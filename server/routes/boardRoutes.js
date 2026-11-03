import express from "express"
import mongoose from "mongoose"
import Board from "../models/Board.js"
import protect from "../middleware/authMiddleware.js"

const boardRoute = express.Router()

boardRoute.get("/", protect, async (req, res) => {
    try {
        const boards = await Board.find({ user: req.user._id }).select("name updatedAt")
        res.json(boards)
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

boardRoute.get("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        const board = await Board.findOne({ _id: req.params.id, user: req.user._id })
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

        const cleanName = typeof name === "string" ? name.trim().slice(0, 50) : ""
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

boardRoute.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        await Board.deleteOne({ _id: req.params.id, user: req.user._id })
        res.json({ message: "Board deleted" })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

export default boardRoute