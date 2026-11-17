import express from "express"
import cors from "cors"
import helmet from "helmet"
import dotenv from "dotenv"
import http from "http"
import { Server } from "socket.io"
import db from "./config/db.js"
import authRoutes from "./routes/authRoutes.js"
import boardRoutes from "./routes/boardRoutes.js"
import { registerBoardSocket } from "./sockets/boardSocket.js"


import adminRoutes from "./routes/adminRoutes.js"
dotenv.config()
db()

const app = express()
const PORT = process.env.PORT

const server = http.createServer(app)

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL },
  maxHttpBufferSize: 5e6,
})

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
app.use("/api/admin", express.json({ limit: "10kb" }), adminRoutes)

app.use("/api/boards", express.json({ limit: "10mb" }), boardRoutes)

registerBoardSocket(io)

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})