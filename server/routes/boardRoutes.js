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
        res.status(500).json({ message: err.message })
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
        res.status(500).json({ message: err.message })
    }
})

boardRoute.put("/:id", protect, async (req, res) => {
    try {
        const { name, elements } = req.body

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid board id" })
        }

        if (!Array.isArray(elements)) {
            return res.status(400).json({ message: "Elements must be a list" })
        }

        const board = await Board.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { $set: { elements }, $setOnInsert: { name: name || "Untitled board" } },
            { new: true, upsert: true }
        )

        res.json(board)
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({ message: "Board id already in use" })
        res.status(500).json({ message: err.message })
    }
})

export default boardRoute