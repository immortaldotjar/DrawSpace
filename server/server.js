import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import db from "./config/db.js";
import dotenv from "dotenv"
import authRoutes from "./routes/authRoutes.js"
import boardRoutes from "./routes/boardRoutes.js"


dotenv.config()
db()
const app = express();
const PORT = process.env.PORT

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

app.use("/api/auth", authRoutes)
app.use("/api/boards", boardRoutes)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
})