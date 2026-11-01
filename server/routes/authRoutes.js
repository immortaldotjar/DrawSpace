import express from "express"
import jwt from "jsonwebtoken"
import User from "../models/User.js"
import protect from "../middleware/authMiddleware.js"
import { signinLimiter, signupLimiter } from "../middleware/rateLimitMiddleware.js"

const authRoutes = express.Router()

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" })

authRoutes.post("/signup", signupLimiter, async (req, res) => {
    try {
        const { name, email, password } = req.body ?? {}

        if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ message: "All fields are required" })
        }
        if (!name.trim() || !email.trim() || !password) {
            return res.status(400).json({ message: "All fields are required" })
        }
        if (password.length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" })
        }
        if (password.length > 72) {
            return res.status(400).json({ message: "Password must be 72 characters or less" })
        }

        const cleanEmail = email.trim().toLowerCase()

        const existing = await User.findOne({ email: cleanEmail })
        if (existing) return res.status(400).json({ message: "Email already registered" })

        const user = await User.create({ name: name.trim(), email: cleanEmail, password })

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        })
    } catch (err) {
        if (err.code === 11000) return res.status(400).json({ message: "Email already registered" })
        res.status(500).json({ message: "Server error" })
    }
})

authRoutes.post("/signin", signinLimiter, async (req, res) => {
    try {
        const { email, password } = req.body ?? {}

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ message: "Email and password are required" })
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() })
        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" })
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        })
    } catch (err) {
        res.status(500).json({ message: "Server error" })
    }
})

authRoutes.get("/me", protect, (req, res) => {
    res.json(req.user)
})

export default authRoutes