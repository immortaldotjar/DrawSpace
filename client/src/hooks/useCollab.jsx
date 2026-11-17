import { useEffect, useRef, useState } from "react"
import { io } from "socket.io-client"
import { applyOps, diffElements } from "../components/CanvasComps/elementOps"

const SOCKET_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "")
const FLUSH_DELAY = 50
const RETRY_DELAY = 3000

const PING_DELAY = 10000

const useCollab = ({ board, token, elements, setElements, onLoaded, onRemote, onClosed, onEnded, onKicked }) => {
    const [status, setStatus] = useState("off")
    const [people, setPeople] = useState({ owner: null, users: [] })

    const socketRef = useRef(null)
    const joinedRef = useRef(null)
    const sentRef = useRef([])
    const timerRef = useRef(null)
    const elementsRef = useRef(elements)
    const callbacksRef = useRef({})

    const boardId = board?.live ? board.id : null

    useEffect(() => {
        elementsRef.current = elements
        callbacksRef.current = { onLoaded, onRemote, onClosed, onEnded, onKicked }
    })

    const flush = () => {
        timerRef.current = null

        const socket = socketRef.current
        const id = joinedRef.current
        if (!socket?.connected || !id) return

        const ops = diffElements(sentRef.current, elementsRef.current)
        if (!ops.upserts.length && !ops.removes.length) return

        sentRef.current = elementsRef.current
        socket.emit("board:ops", { boardId: id, ...ops })
    }

    useEffect(() => {
        if (!joinedRef.current || timerRef.current) return
        timerRef.current = setTimeout(flush, FLUSH_DELAY)
    }, [elements])

    useEffect(() => {
        if (!boardId || !token) {
            setStatus("off")
            setPeople({ owner: null, users: [] })
            return
        }

        setStatus("connecting")

        const socket = io(SOCKET_URL, { auth: { token } })
        socketRef.current = socket

        let retry = null

        const ping = setInterval(() => {
            if (!joinedRef.current) return

            const sent = performance.now()
            socket.emit("board:ping", () => socket.emit("board:rtt", Math.round(performance.now() - sent)))
        }, PING_DELAY)



        const join = () => {
            socket.emit("board:join", boardId, (res) => {
                if (res?.error === "Board not found") {
                    callbacksRef.current.onClosed?.(boardId)
                    return
                }

                if (!res?.elements) {
                    retry = setTimeout(join, RETRY_DELAY)
                    return
                }

                joinedRef.current = boardId
                sentRef.current = res.elements
                callbacksRef.current.onLoaded?.(res.elements)
                setStatus("connected")
            })
        }

        socket.on("connect", join)

        socket.on("disconnect", () => {
            joinedRef.current = null
            setStatus("disconnected")
        })

        socket.on("connect_error", () => setStatus("disconnected"))

        socket.on("board:ops", (ops) => {
            if (!joinedRef.current) return
            sentRef.current = applyOps(sentRef.current, ops)
            callbacksRef.current.onRemote?.(ops)
            setElements((prev) => applyOps(prev, ops))
        })

        socket.on("board:closed", () => callbacksRef.current.onClosed?.(boardId))

        socket.on("board:presence", setPeople)

        socket.on("board:kicked", () => callbacksRef.current.onKicked?.(boardId))

        socket.on("board:ended", () => callbacksRef.current.onEnded?.(boardId))

        return () => {
            clearTimeout(retry)

            clearInterval(ping)
            clearTimeout(timerRef.current)
            timerRef.current = null
            joinedRef.current = null
            socketRef.current = null
            socket.disconnect()
        }
    }, [boardId, token, setElements])

    return { status, people, locked: Boolean(boardId) && status !== "connected" }
}

export { useCollab }