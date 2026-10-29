import express from "express"
import Board from "../models/Board.js"
import protect from "../middleware/authMiddleware.js"

const router = express.Router()

router.get("/", protect, async (req, res) => {
    try {
        const boards = await Board.find({ user: req.user._id }).select("name updatedAt")
        res.json(boards)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.post("/", protect, async (req, res) => {
    try {
        const { name, elements } = req.body
        const board = await Board.create({ user: req.user._id, name, elements: elements || [] })
        res.status(201).json(board)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.get("/:id", protect, async (req, res) => {
    try {
        const board = await Board.findOne({ _id: req.params.id, user: req.user._id })
        if (!board) return res.status(404).json({ message: "Board not found" })
        res.json(board)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.put("/:id", protect, async (req, res) => {
    try {
        const { elements } = req.body
        const board = await Board.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { elements },
            { new: true }
        )
        if (!board) return res.status(404).json({ message: "Board not found" })
        res.json(board)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

export default router