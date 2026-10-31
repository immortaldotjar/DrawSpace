import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import api from "../../api/axios"
import {
    getBoards,
    saveBoards,
    getBoardElements,
    cacheBoard,
    getPending,
    markPending,
    clearPending,
    saveBoardEdit,
    createBoardId,
} from "../components/WorkspaceComps/boardStorage"

const LOCAL_KEY = "drawspace_elements"

const readLocalBoard = () => {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_KEY)) || []
    } catch {
        return []
    }
}

const useWorkspaces = (user, token) => {
    const [elements, setElements] = useState(readLocalBoard)
    const [workspaces, setWorkspaces] = useState(getBoards)
    const [activeId, setActiveId] = useState(null)
    const elementsRef = useRef(elements)
    const activeIdRef = useRef(activeId)

    const headers = { Authorization: `Bearer ${token}` }

    const persist = (id, list) => {
        if (id === null) localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
        else saveBoardEdit(id, list)
    }

    const syncBoard = async (id) => {
        if (!getPending().includes(id)) return
        const sent = JSON.stringify(getBoardElements(id))
        const name = getBoards().find((board) => board.id === id)?.name
        try {
            await api.put(`/boards/${id}`, { name, elements: JSON.parse(sent) }, { headers })
            if (JSON.stringify(getBoardElements(id)) === sent) clearPending(id)
        } catch { }
    }

    const syncAll = () => getPending().forEach(syncBoard)

    const syncPending = async () => {
        persist(activeIdRef.current, elementsRef.current)
        await Promise.all(getPending().map(syncBoard))
        return getPending().length === 0
    }

    useEffect(() => {
        const timeout = setTimeout(() => {
            persist(activeId, elements)
            if (activeId) syncBoard(activeId)
        }, 300)

        return () => clearTimeout(timeout)
    }, [elements, activeId])

    useEffect(() => {
        if (!user) return
        syncAll()
        const interval = setInterval(syncAll, 15000)
        window.addEventListener("online", syncAll)

        return () => {
            clearInterval(interval)
            window.removeEventListener("online", syncAll)
        }
    }, [user, token])

    useEffect(() => {
        if (!user) return

        const loadBoards = async () => {
            try {
                const res = await api.get("/boards", { headers })
                const serverList = res.data.map((b) => ({ id: b._id, name: b.name }))
                const pending = getPending()
                const localOnly = getBoards().filter(
                    (board) => pending.includes(board.id) && !serverList.some((s) => s.id === board.id)
                )
                const list = [...serverList, ...localOnly]
                saveBoards(list)
                setWorkspaces(list)

                serverList.forEach(async (board) => {
                    if (getBoardElements(board.id) !== null) return
                    try {
                        const full = await api.get(`/boards/${board.id}`, { headers })
                        cacheBoard(board.id, full.data.elements)
                    } catch { }
                })
            } catch { }
        }

        loadBoards()
    }, [user, token])

    const switchTo = (id, nextElements) => {
        const previousId = activeIdRef.current
        persist(previousId, elementsRef.current)
        if (previousId) syncBoard(previousId)
        cacheBoard(id, nextElements)
        setActiveId(id)
        setElements(nextElements)
    }

    const selectWorkspace = async (id) => {
        if (id === activeIdRef.current) return true

        let next = getBoardElements(id)

        if (!getPending().includes(id)) {
            try {
                const res = await api.get(`/boards/${id}`, { headers })
                next = res.data.elements
            } catch { }
        }

        if (next === null) {
            toast.error("This board isn't available offline yet")
            return false
        }

        switchTo(id, next)
        return true
    }

    const createWorkspace = () => {
        const id = createBoardId()
        const list = [...workspaces, { id, name: `Board ${workspaces.length + 1}` }]

        saveBoards(list)
        setWorkspaces(list)
        markPending(id)
        switchTo(id, [])
        syncBoard(id)

        if (!navigator.onLine) toast("Board created offline. It will sync when you're back online.")
    }

    return { elements, setElements, workspaces, activeId, selectWorkspace, createWorkspace, syncPending }
}

export { useWorkspaces }