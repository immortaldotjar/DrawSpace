import express from "express"
import crypto from "crypto"
import mongoose from "mongoose"
import Board from "../models/Board.js"
import protect from "../middleware/authMiddleware.js"
import { joinLimiter } from "../middleware/rateLimitMiddleware.js"
import { isLive, closeRoom, endRoom, kickUser } from "../sockets/boardSocket.js"

const boardRoute = express.Router()

const cleanBoardName = (name) => (typeof name === "string" ? name.trim().slice(0, 50) : "")

const hasAccess = (userId) => ({ $or: [{ user: userId }, { members: userId }] })

boardRoute.get("/", protect, async (req, res) => {
    try {
        const userId = req.user._id
        const boards = await Board.find(hasAccess(userId))
            .select("name user members inviteCode updatedAt")
            .lean()

        res.json(
            boards.map((board) => ({
                _id: board._id,
                name: board.name,
                updatedAt: board.updatedAt,
                owner: String(board.user) === String(userId),
                live: Boolean(board.inviteCode) || (board.members?.length ?? 0) > 0,
            }))
        )
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.post("/join/:code", protect, joinLimiter, async (req, res) => {
    try {
        const { code } = req.params
        if (!/^[a-f0-9]{32}$/.test(code)) {
            return res.status(404).json({ message: "This invite link isn't valid" })
        }

        const userId = req.user._id

        const own = await Board.findOne({ inviteCode: code, user: userId }).select("name")
        if (own) return res.json({ id: own._id, name: own.name, owner: true })

        const board = await Board.findOneAndUpdate(
            { inviteCode: code, kicked: { $ne: userId } },
            { $addToSet: { members: userId } },
            { returnDocument: "after" }
        ).select("name")

        if (!board) return res.status(404).json({ message: "This invite link isn't valid" })

        res.json({ id: board._id, name: board.name, owner: false })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.get("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        const board = await Board.findOne({ _id: req.params.id, ...hasAccess(req.user._id) })
            .select("-inviteCode -members -kicked")

        if (!board) return res.status(404).json({ message: "Board not found" })
        res.json(board)
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.put("/:id", protect, async (req, res) => {
    try {
        const { name, elements } = req.body ?? {}

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        if (!Array.isArray(elements)) {
            return res.status(400).json({ message: "Elements must be a list" })
        }

        const cleanName = cleanBoardName(name)

        if (isLive(req.params.id)) {
            if (cleanName) {
                await Board.updateOne({ _id: req.params.id, user: req.user._id }, { $set: { name: cleanName } })
            }
            return res.json({ message: "Board is live" })
        }

        const update = { $set: { elements } }

        if (cleanName) update.$set.name = cleanName
        else update.$setOnInsert = { name: "Untitled board" }

        const board = await Board.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            update,
            { returnDocument: "after", upsert: true }
        )

        res.json(board)
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({ message: "Board id already in use" })
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.patch("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        const cleanName = cleanBoardName(req.body?.name)
        if (!cleanName) return res.status(400).json({ message: "Name is required" })

        const board = await Board.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: { name: cleanName } },
            { returnDocument: "after" }
        ).select("name")

        if (!board) return res.status(404).json({ message: "Board not found" })
        res.json(board)
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.post("/:id/invite", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        const filter = { _id: req.params.id, user: req.user._id }

        await Board.updateOne(
            { ...filter, inviteCode: { $exists: false } },
            { $set: { inviteCode: crypto.randomBytes(16).toString("hex") } }
        )

        const board = await Board.findOne(filter).select("inviteCode").lean()
        if (!board) return res.status(404).json({ message: "Board not found" })

        res.json({ code: board.inviteCode })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.post("/:id/stop", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        const board = await Board.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $unset: { inviteCode: "" }, $set: { members: [] } }
        ).select("_id")

        if (!board) return res.status(404).json({ message: "Board not found" })

        await endRoom(req.params.id)

        res.json({ message: "Live session ended" })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.post("/:id/kick", protect, async (req, res) => {
    try {
        const userId = req.body?.userId

        if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(userId)) {
            return res.status(400).json({ message: "Invalid request" })
        }

        if (String(userId) === String(req.user._id)) {
            return res.status(400).json({ message: "You can't remove yourself" })
        }

        const board = await Board.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $pull: { members: userId }, $addToSet: { kicked: userId } }
        ).select("_id")

        if (!board) return res.status(404).json({ message: "Board not found" })

        kickUser(req.params.id, userId)

        res.json({ message: "Removed" })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        const userId = req.user._id
        const board = await Board.findOne({ _id: req.params.id, ...hasAccess(userId) }).select("user").lean()

        if (board && String(board.user) === String(userId)) {
            await Board.deleteOne({ _id: req.params.id, user: userId })
            closeRoom(req.params.id)
        } else if (board) {
            await Board.updateOne({ _id: req.params.id }, { $pull: { members: userId } })
        }

        res.json({ message: "Board deleted" })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

export default boardRoute