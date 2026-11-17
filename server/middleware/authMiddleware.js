import jwt from "jsonwebtoken"
import User from "../models/User.js"

const ACTIVE_GAP = 5 * 60 * 1000

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Not authorized" })
    }

    try {
        const token = authHeader.split(" ")[1]
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = await User.findById(decoded.id).select("-password")

        if (!req.user) return res.status(401).json({ message: "Not authorized" })

        if (!req.user.lastActiveAt || Date.now() - req.user.lastActiveAt > ACTIVE_GAP) {
            User.updateOne({ _id: req.user._id }, { $set: { lastActiveAt: new Date() } }, { timestamps: false }).catch(() => { })
        }

        next()
    } catch (err) {
        res.status(401).json({ message: "Not authorized" })
    }
}

export default authMiddleware