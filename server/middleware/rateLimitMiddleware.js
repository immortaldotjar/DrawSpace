import { rateLimit } from "express-rate-limit"
import { recordBlocked } from "../utils/metrics.js"

const MINUTE = 60 * 1000

const makeLimiter = (name, { windowMs, limit, message, ...options }) =>
    rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        ...options,
        handler: (req, res) => {
            recordBlocked(name, req.ip)
            res.status(429).json({ message })
        },
    })

const signinLimiter = makeLimiter("signin", {
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    message: "Too many sign in attempts. Please try again in 15 minutes.",
})

const signupLimiter = makeLimiter("signup", {
    windowMs: 60 * MINUTE,
    limit: 10,
    message: "Too many accounts created from this device. Please try again later.",
})

const joinLimiter = makeLimiter("join", {
    windowMs: 15 * MINUTE,
    limit: 30,
    message: "Too many attempts. Please try again later.",
})

const adminLimiter = makeLimiter("admin", {
    windowMs: 15 * MINUTE,
    limit: 5,
    skipSuccessfulRequests: true,
    message: "Too many attempts. Please try again in 15 minutes.",
})

export { signinLimiter, signupLimiter, joinLimiter, adminLimiter }