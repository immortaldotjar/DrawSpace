import jwt from "jsonwebtoken"

const adminMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Not authorized" })
    }

    try {
        const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET)

        if (decoded.role !== "admin") return res.status(401).json({ message: "Not authorized" })

        next()
    } catch (err) {
        res.status(401).json({ message: "Not authorized" })
    }
}

export default adminMiddleware