import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import db from "./config/db.js";
import dotenv from "dotenv"
import authRoute from "./routes/authRoutes.js"
import boardRoute from "./routes/boardRoutes.js"


dotenv.config()
db()
const app = express();
const PORT = process.env.PORT

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" })
})

app.use("/api/auth", authRoute)
app.use("/api/boards", boardRoute)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
})