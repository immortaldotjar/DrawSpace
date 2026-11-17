import express from "express"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import Board from "../models/Board.js"
import adminMiddleware from "../middleware/adminMiddleware.js"
import { adminLimiter } from "../middleware/rateLimitMiddleware.js"

const adminRoutes = express.Router()

const DAYS = 30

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

adminRoutes.get("/stats", adminMiddleware, async (req, res) => {
    try {
        const { start, days } = lastDays()

        const [users, boards, sharedBoards, signups, created, perUser, shapes] = await Promise.all([
            User.countDocuments(),
            Board.countDocuments(),
            Board.countDocuments({ $or: [{ inviteCode: { $exists: true } }, { "members.0": { $exists: true } }] }),
            countByDay(User, start),
            countByDay(Board, start),
            User.aggregate([
                { $lookup: { from: Board.collection.name, localField: "_id", foreignField: "user", as: "boards" } },
                { $project: { _id: 0, name: 1, boards: { $size: "$boards" } } },
            ]),
            Board.aggregate([
                { $unwind: "$elements" },
                { $group: { _id: "$elements.type", count: { $sum: 1 } } },
            ]),
        ])

        const totalShapes = shapes.reduce((sum, row) => sum + row.count, 0)

        res.json({
            totals: {
                users,
                boards,
                sharedBoards,
                shapes: totalShapes,
                avgBoards: users ? Math.round((boards / users) * 10) / 10 : 0,
            },
            signups: fillDays(days, signups),
            boardsCreated: fillDays(days, created),
            topUsers: [...perUser].sort((a, b) => b.boards - a.boards).slice(0, 10),
            distribution: BUCKETS.map(({ label, min, max }) => ({
                label,
                users: perUser.filter((u) => u.boards >= min && u.boards <= max).length,
            })),
            shapes: shapes.map((row) => ({ type: row._id, count: row.count })).sort((a, b) => b.count - a.count),
            sharing: [
                { name: "Private", value: boards - sharedBoards },
                { name: "Shared", value: sharedBoards },
            ],
        })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

export default adminRoutes