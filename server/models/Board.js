import mongoose from "mongoose"

const boardSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        kicked: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
        inviteCode: { type: String, unique: true, sparse: true },
        name: { type: String, required: true },
        elements: { type: Array, default: [] },
    },
    { timestamps: true }
)

const Board = mongoose.model("Board", boardSchema)

export default Board