import express from "express"
import cors from "cors"
import helmet from "helmet"
import dotenv from "dotenv"
import db from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import boardRoutes from "./routes/boardRoutes.js"

dotenv.config()
db()


const app = express()
const PORT = process.env.PORT

app.set("trust proxy", 1)
app.use(helmet({
  crossOriginResourcePolicy: {
    policy: "cross-origin"
  }
}))


app.use(cors({
  origin: process.env.CLIENT_URL
}))

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

app.use("/api/auth", express.json({ limit: "10kb" }), authRoutes)
app.use("/api/boards", express.json({ limit: "10mb" }), boardRoutes)


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})