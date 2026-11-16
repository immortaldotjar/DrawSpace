import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import User from "../models/User.js"
import Board from "../models/Board.js"

const rooms = new Map()
const loading = new Map()

const SAVE_DELAY = 1500
const MAX_OPS = 2000
const TYPES = ["pencil", "line", "rectangle", "ellipse", "text"]

let io = null

const roomName = (boardId) => `board:${boardId}`

const isValidElement = (el) =>
    el && typeof el === "object" && Number.isFinite(el.id) && TYPES.includes(el.type)

const roomSize = (boardId) => io.sockets.adapter.rooms.get(roomName(boardId))?.size ?? 0

const saveRoom = async (boardId) => {
    const room = rooms.get(boardId)
    if (!room) return

    clearTimeout(room.timer)
    room.timer = null

    try {
        await Board.updateOne({ _id: boardId }, { $set: { elements: [...room.elements.values()] } })
    } catch { }
}

const scheduleSave = (boardId) => {
    const room = rooms.get(boardId)
    if (!room || room.timer) return
    room.timer = setTimeout(() => saveRoom(boardId), SAVE_DELAY)
}

const loadRoom = async (boardId) => {
    const board = await Board.findById(boardId).select("elements user").lean()
    const room = { elements: new Map(board.elements.map((el) => [el.id, el])), owner: String(board.user), timer: null }
    rooms.set(boardId, room)
    return room
}

const openRoom = (boardId) => {
    if (rooms.has(boardId)) return rooms.get(boardId)
    if (!loading.has(boardId)) {
        loading.set(boardId, loadRoom(boardId).finally(() => loading.delete(boardId)))
    }
    return loading.get(boardId)
}

const socketsIn = (boardId) =>
    [...io.sockets.sockets.values()].filter((socket) => socket.data.boardId === boardId)

const broadcastPresence = (boardId) => {
    const room = rooms.get(boardId)
    if (!room) return

    const people = new Map()
    socketsIn(boardId).forEach((socket) => people.set(String(socket.data.user._id), socket.data.user.name))

    io.to(roomName(boardId)).emit("board:presence", {
        owner: room.owner,
        users: [...people].map(([id, name]) => ({ id, name })),
    })
}

const kickUser = (boardId, userId) => {
    const id = String(boardId)

    socketsIn(id)
        .filter((socket) => String(socket.data.user._id) === String(userId))
        .forEach((socket) => {
            socket.emit("board:kicked")
            socket.leave(roomName(id))
            socket.data.boardId = null
        })

    broadcastPresence(id)
}

const leaveRoom = async (socket) => {
    const boardId = socket.data.boardId
    if (!boardId) return

    socket.leave(roomName(boardId))
    socket.data.boardId = null

    if (roomSize(boardId) > 0) {
        broadcastPresence(boardId)
        return
    }

    await saveRoom(boardId)
    if (roomSize(boardId) === 0) rooms.delete(boardId)
}

const isLive = (boardId) => rooms.has(String(boardId))

const closeRoom = (boardId) => {
    const id = String(boardId)
    const room = rooms.get(id)
    if (!room) return

    clearTimeout(room.timer)
    io.to(roomName(id)).emit("board:closed")
    io.in(roomName(id)).socketsLeave(roomName(id))
    rooms.delete(id)
}

const endRoom = async (boardId) => {
    const id = String(boardId)
    if (!rooms.has(id)) return

    await saveRoom(id)
    io.to(roomName(id)).emit("board:ended")
    io.in(roomName(id)).socketsLeave(roomName(id))
    rooms.delete(id)
}

const registerBoardSocket = (server) => {
    io = server

    io.use(async (socket, next) => {
        try {
            const decoded = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET)
            const user = await User.findById(decoded.id).select("name")
            if (!user) return next(new Error("Not authorized"))

            socket.data.user = user
            next()
        } catch {
            next(new Error("Not authorized"))
        }
    })

    io.on("connection", (socket) => {
        socket.on("board:join", async (boardId, ack) => {
            if (typeof ack !== "function") return

            try {
                if (typeof boardId !== "string" || !mongoose.isValidObjectId(boardId)) {
                    return ack({ error: "Invalid board" })
                }

                const userId = socket.data.user._id
                const allowed = await Board.exists({
                    _id: boardId,
                    $or: [{ user: userId }, { members: userId }],
                })
                if (!allowed) return ack({ error: "Board not found" })

                await leaveRoom(socket)

                const room = await openRoom(boardId)
                socket.join(roomName(boardId))
                socket.data.boardId = boardId
                broadcastPresence(boardId)

                ack({ elements: [...room.elements.values()] })
            } catch {
                ack({ error: "Server error" })
            }
        })

        socket.on("board:ops", (payload) => {
            const boardId = socket.data.boardId
            const room = rooms.get(boardId)

            if (!room || !payload || payload.boardId !== boardId) return

            const upserts = Array.isArray(payload.upserts)
                ? payload.upserts.filter(isValidElement).slice(0, MAX_OPS)
                : []
            const removes = Array.isArray(payload.removes)
                ? payload.removes.filter(Number.isFinite).slice(0, MAX_OPS)
                : []

            if (!upserts.length && !removes.length) return

            removes.forEach((id) => room.elements.delete(id))
            upserts.forEach((el) => room.elements.set(el.id, el))

            socket.to(roomName(boardId)).emit("board:ops", { upserts, removes })
            scheduleSave(boardId)
        })

        socket.on("disconnect", () => leaveRoom(socket))
    })
}

export { registerBoardSocket, isLive, closeRoom, endRoom, kickUser }