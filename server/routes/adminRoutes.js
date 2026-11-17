import express from "express"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import User from "../models/User.js"
import Board from "../models/Board.js"
import adminMiddleware from "../middleware/adminMiddleware.js"
import { adminLimiter } from "../middleware/rateLimitMiddleware.js"
import { closeRoom, disconnectUser, liveRooms } from "../sockets/boardSocket.js"
import { snapshot } from "../utils/metrics.js"
import { analyzeBoards } from "../utils/boardStats.js"
const adminRoutes = express.Router()

const DAYS = 30
const PAGE_SIZE = 10

const DAY = 24 * 60 * 60 * 1000

const BUCKETS = [
    { label: "0", min: 0, max: 0 },
    { label: "1", min: 1, max: 1 },
    { label: "2-3", min: 2, max: 3 },
    { label: "4-5", min: 4, max: 5 },
    { label: "6+", min: 6, max: Infinity },
]

const safeEqual = (a, b) =>
    crypto.timingSafeEqual(
        crypto.createHash("sha256").update(a).digest(),
        crypto.createHash("sha256").update(b).digest()
    )

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const boardsOf = (fields) => ({
    $lookup: {
        from: Board.collection.name,
        let: { id: "$_id" },
        pipeline: [{ $match: { $expr: { $eq: ["$user", "$$id"] } } }, { $project: fields }],
        as: "boards",
    },
})

const lastDays = () => {
    const start = new Date()
    start.setUTCHours(0, 0, 0, 0)
    start.setUTCDate(start.getUTCDate() - (DAYS - 1))

    const days = Array.from({ length: DAYS }, (_, i) => {
        const day = new Date(start)
        day.setUTCDate(start.getUTCDate() + i)
        return day.toISOString().slice(0, 10)
    })

    return { start, days }
}

const countByDay = (Model, start) =>
    Model.aggregate([
        { $match: { createdAt: { $gte: start } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    ])

const fillDays = (days, rows) => {
    const counts = new Map(rows.map((row) => [row._id, row.count]))
    return days.map((day) => ({ day, count: counts.get(day) ?? 0 }))
}

adminRoutes.post("/signin", adminLimiter, (req, res) => {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET } = process.env

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
        return res.status(503).json({ message: "Admin access isn't set up" })
    }

    const { email, password } = req.body ?? {}

    if (typeof email !== "string" || typeof password !== "string") {
        return res.status(400).json({ message: "Email and password are required" })
    }

    const emailOk = safeEqual(email.trim().toLowerCase(), ADMIN_EMAIL.trim().toLowerCase())
    const passwordOk = safeEqual(password, ADMIN_PASSWORD)

    if (!emailOk || !passwordOk) {
        return res.status(401).json({ message: "Invalid email or password" })
    }

    res.json({ token: jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "12h" }) })
})

const boardRows = () =>
    Board.aggregate([
        {
            $project: {
                user: 1,
                name: 1,
                createdAt: 1,
                updatedAt: 1,
                bytes: { $bsonSize: "$$ROOT" },
                elements: { $size: { $ifNull: ["$elements", []] } },
                members: { $size: { $ifNull: ["$members", []] } },
                linked: { $ne: [{ $type: "$inviteCode" }, "missing"] },
            },
        },
    ])

adminRoutes.get("/stats", adminMiddleware, async (req, res) => {
    try {
        const { start, days } = lastDays()
        const now = Date.now()

        const [users, rows, joined, signups, created, dau, wau, mau] = await Promise.all([
            User.countDocuments(),
            boardRows(),
            Board.distinct("members"),
            countByDay(User, start),
            countByDay(Board, start),
            User.countDocuments({ lastActiveAt: { $gte: new Date(now - DAY) } }),
            User.countDocuments({ lastActiveAt: { $gte: new Date(now - 7 * DAY) } }),
            User.countDocuments({ lastActiveAt: { $gte: new Date(now - 30 * DAY) } }),
        ])

        const owners = await User.find({ _id: { $in: [...new Set(rows.map((row) => String(row.user)))] } }).select("name").lean()
        const names = new Map(owners.map((owner) => [String(owner._id), owner.name]))

        const board = analyzeBoards(rows, names, now)
        const counts = [...board.boardsPerUser, ...Array(Math.max(0, users - board.boardsPerUser.length)).fill(0)]

        res.json({
            totals: {
                users,
                boards: rows.length,
                sharedBoards: board.shared,
                storage: board.storage,
                avgBoards: users ? Math.round((rows.length / users) * 10) / 10 : 0,
                avgBoardBytes: board.avgBoardBytes,
            },
            activity: { dau, wau, mau, stickiness: mau ? Math.round((dau / mau) * 100) : 0 },
            sharing: {
                reach: users ? Math.round((joined.length / users) * 100) : 0,
                joined: joined.length,
                liveLinks: board.liveLinks,
                avgCollaborators: board.avgCollaborators,
                boards: [
                    { name: "Private", value: rows.length - board.shared },
                    { name: "Shared", value: board.shared },
                ],
                collaboration: board.collaboration,
            },
            boards: {
                createdToday: board.createdToday,
                avgLifespanDays: board.avgLifespanDays,
                bloated: board.bloated,
                cleanup: board.cleanup,
                rapidCreators: board.rapidCreators,
            },
            signups: fillDays(days, signups),
            boardsCreated: fillDays(days, created),
            boardsByUser: board.boardsByUser,
            storageByUser: board.storageByUser,
            largestBoards: board.largestBoards,
            sizeBuckets: board.sizeBuckets,
            distribution: BUCKETS.map(({ label, min, max }) => ({
                label,
                users: counts.filter((count) => count >= min && count <= max).length,
            })),
        })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

adminRoutes.get("/live", adminMiddleware, async (req, res) => {
    try {
        const rooms = liveRooms()
        const boards = await Board.find({ _id: { $in: rooms.map((room) => room.id) } }).select("name").lean()
        const names = new Map(boards.map((board) => [String(board._id), board.name]))

        res.json({ ...snapshot(), rooms: rooms.map((room) => ({ ...room, name: names.get(room.id) ?? "Board" })) })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

adminRoutes.get("/users", adminMiddleware, async (req, res) => {
    try {
        const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 50) : ""
        const page = Math.max(1, parseInt(req.query.page, 10) || 1)

        const pattern = { $regex: escapeRegex(search), $options: "i" }
        const filter = search ? { $or: [{ name: pattern }, { email: pattern }] } : {}

        const total = await User.countDocuments(filter)

        const users = await User.aggregate([
            { $match: filter },
            { $sort: { createdAt: -1 } },
            { $skip: (page - 1) * PAGE_SIZE },
            { $limit: PAGE_SIZE },
            boardsOf({ updatedAt: 1 }),
            { $project: { name: 1, email: 1, createdAt: 1, boards: { $size: "$boards" }, lastActive: { $max: "$boards.updatedAt" } } },
        ])

        res.json({ users, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

adminRoutes.get("/users/:id/boards", adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid user id" })
        }

        const boards = await Board.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(req.params.id) } },
            { $sort: { updatedAt: -1 } },
            { $limit: 50 },
            {
                $project: {
                    name: 1,
                    updatedAt: 1,
                    shapes: { $size: { $ifNull: ["$elements", []] } },
                    live: {
                        $or: [
                            { $ne: [{ $type: "$inviteCode" }, "missing"] },
                            { $gt: [{ $size: { $ifNull: ["$members", []] } }, 0] },
                        ],
                    },
                },
            },
        ])

        res.json(boards)
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

adminRoutes.delete("/users/:id", adminMiddleware, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid user id" })
        }

        const user = await User.findById(req.params.id).select("_id")
        if (!user) return res.status(404).json({ message: "User not found" })

        const owned = await Board.find({ user: user._id }).select("_id").lean()
        owned.forEach((board) => closeRoom(board._id))

        await Board.deleteMany({ user: user._id })
        await Board.updateMany(
            { $or: [{ members: user._id }, { kicked: user._id }] },
            { $pull: { members: user._id, kicked: user._id } }
        )

        disconnectUser(user._id)
        await User.deleteOne({ _id: user._id })

        res.json({ message: "User deleted" })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

export default adminRoutes