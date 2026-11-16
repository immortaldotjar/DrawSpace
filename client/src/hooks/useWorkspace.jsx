import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import api from "../../api/axios"
import {
    ACTIVE_KEY,
    JOIN_KEY,
    getBoards,
    saveBoards,
    getBoardElements,
    cacheBoard,
    getPending,
    markPending,
    clearPending,
    saveBoardEdit,
    createBoardId,
    removeBoard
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

    useEffect(() => {
        elementsRef.current = elements
        activeIdRef.current = activeId
    })

    const persist = (id, list) => {
        if (id === null) {
            localStorage.setItem(LOCAL_KEY, JSON.stringify(list))
            return
        }

        const board = getBoards().find((item) => item.id === id)
        if (!board) return

        if (board.live || board.owner === false) cacheBoard(id, list)
        else saveBoardEdit(id, list)
    }

    const syncBoard = async (id) => {
        if (!getPending().includes(id)) return
        const current = getBoardElements(id)
        if (current === null) return
        const sent = JSON.stringify(current)
        const name = getBoards().find((board) => board.id === id)?.name
        try {
            await api.put(`/boards/${id}`, { name, elements: current }, { headers })
            const sameName = getBoards().find((board) => board.id === id)?.name === name
            if (sameName && JSON.stringify(getBoardElements(id)) === sent) clearPending(id)
        } catch { }
    }

    const syncAll = () => getPending().forEach(syncBoard)

    const syncPending = async () => {
        if (activeIdRef.current) persist(activeIdRef.current, elementsRef.current)
        await Promise.all(getPending().map(syncBoard))
        return getPending().length === 0
    }

    const switchTo = (id, nextElements) => {
        const previousId = activeIdRef.current

        if (previousId) {
            persist(previousId, elementsRef.current)
            syncBoard(previousId)
        }

        cacheBoard(id, nextElements)
        activeIdRef.current = id
        elementsRef.current = nextElements
        setActiveId(id)
        setElements(nextElements)
    }

    const openBoard = async (id) => {
        const board = getBoards().find((item) => item.id === id)
        let next = getBoardElements(id)

        if (!board?.live && !getPending().includes(id)) {
            try {
                const res = await api.get(`/boards/${id}`, { headers })
                next = res.data.elements
            } catch { }
        }

        if (next === null && board?.live) next = []

        if (next === null) {
            toast.error("This board isn't available offline yet")
            return false
        }

        switchTo(id, next)
        return true
    }

    const addBoard = (entry, initialElements, pending) => {
        const list = [...getBoards(), entry]
        saveBoards(list)
        setWorkspaces(list)
        cacheBoard(entry.id, initialElements)
        if (pending) markPending(entry.id)
    }

    const createWorkspace = () => {
        const id = createBoardId()
        addBoard({ id, name: `Board ${getBoards().length + 1}`, owner: true, live: false }, [], true)
        switchTo(id, [])
        syncBoard(id)

        if (!navigator.onLine) toast("Board created offline. It will sync when you're back online.")
    }

    const fetchBoards = async () => {
        try {
            const res = await api.get("/boards", { headers })
            const pending = getPending()
            const local = getBoards()

            const serverList = res.data.map((b) => ({
                id: b._id,
                name: (pending.includes(b._id) && local.find((l) => l.id === b._id)?.name) || b.name,
                owner: b.owner,
                live: b.live,
            }))

            const localOnly = local.filter(
                (board) => pending.includes(board.id) && !serverList.some((s) => s.id === board.id)
            )

            const list = [...serverList, ...localOnly]
            saveBoards(list)
            setWorkspaces(list)

            serverList.forEach(async (board) => {
                if (board.live || getBoardElements(board.id) !== null) return
                try {
                    const full = await api.get(`/boards/${board.id}`, { headers })
                    cacheBoard(board.id, full.data.elements)
                } catch { }
            })

            return list
        } catch {
            return getBoards()
        }
    }

    const joinFromInvite = async () => {
        const code = sessionStorage.getItem(JOIN_KEY)
        if (!code) return null

        sessionStorage.removeItem(JOIN_KEY)

        try {
            const res = await api.post(`/boards/join/${code}`, {}, { headers })
            const { id, name, owner } = res.data

            if (!getBoards().some((board) => board.id === id)) {
                saveBoards([...getBoards(), { id, name, owner, live: true }])
                setWorkspaces(getBoards())
            }

            if (!owner) toast.success(`You joined ${name}`)
            return id
        } catch {
            toast.error("This invite link isn't valid")
            return null
        }
    }

    useEffect(() => {
        if (!user) return

        let cancelled = false

        const start = async () => {
            let list = await fetchBoards()
            if (cancelled) return

            let openId = null
            let adopted = false

            const guest = activeIdRef.current === null ? elementsRef.current : []

            if (guest.length) {
                const id = createBoardId()
                const name = `Board ${list.length + 1}`
                addBoard({ id, name, owner: true, live: false }, guest, true)
                adopted = true
                openId = id
                toast(`Your drawing was saved as ${name}`)
            }

            const joinedId = await joinFromInvite()
            if (cancelled) return
            if (joinedId) openId = joinedId

            if (!openId) {
                list = getBoards()
                const remembered = localStorage.getItem(ACTIVE_KEY)
                openId = list.find((board) => board.id === remembered)?.id ?? list[0]?.id ?? null
            }

            if (openId) {
                if (await openBoard(openId)) {
                    if (adopted) localStorage.removeItem(LOCAL_KEY)
                    syncBoard(openId)
                    return
                }
            }

            if (adopted) localStorage.removeItem(LOCAL_KEY)
            createWorkspace()
        }

        start()

        return () => {
            cancelled = true
        }
    }, [user, token])

    useEffect(() => {
        if (activeId) localStorage.setItem(ACTIVE_KEY, activeId)
    }, [activeId])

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
        if (user) return
        setWorkspaces([])
        setActiveId(null)
        setElements(readLocalBoard())
    }, [user])

    const selectWorkspace = async (id) => {
        if (id === activeIdRef.current) return true
        return openBoard(id)
    }

    const renameWorkspace = (id, name) => {
        const clean = name.trim().slice(0, 50)
        const current = getBoards().find((board) => board.id === id)
        if (!clean || !current || clean === current.name || current.owner === false) return

        const list = getBoards().map((board) => (board.id === id ? { ...board, name: clean } : board))
        saveBoards(list)
        setWorkspaces(list)
        markPending(id)
        syncBoard(id)
    }

    const dropWorkspace = async (id) => {
        const list = getBoards().filter((board) => board.id !== id)
        saveBoards(list)
        setWorkspaces(list)
        removeBoard(id)

        if (id !== activeIdRef.current) return

        if (list[0] && (await openBoard(list[0].id))) return

        createWorkspace()
    }

    const deleteWorkspace = async (id) => {
        try {
            await api.delete(`/boards/${id}`, { headers })
        } catch {
            toast.error(
                navigator.onLine
                    ? "Couldn't delete the board. Try again."
                    : "You're offline. Connect to the internet to delete a board."
            )
            return
        }

        await dropWorkspace(id)
    }

    const shareWorkspace = async (id) => {
        if (id === activeIdRef.current) persist(id, elementsRef.current)

        await syncBoard(id)

        if (getPending().includes(id)) {
            toast.error("Couldn't save the board yet. Try again in a moment.")
            return null
        }

        try {
            const res = await api.post(`/boards/${id}/invite`, {}, { headers })
            const list = getBoards().map((board) => (board.id === id ? { ...board, live: true } : board))
            saveBoards(list)
            setWorkspaces(list)
            return `${window.location.origin}/join/${res.data.code}`
        } catch {
            toast.error("Couldn't create an invite link. Try again.")
            return null
        }
    }

    const markStopped = (id) => {
        const list = getBoards().map((board) => (board.id === id ? { ...board, live: false } : board))
        saveBoards(list)
        setWorkspaces(list)
    }

    const stopSharing = async (id) => {
        try {
            await api.post(`/boards/${id}/stop`, {}, { headers })
        } catch {
            toast.error(
                navigator.onLine
                    ? "Couldn't end the live session. Try again."
                    : "You're offline. Connect to the internet to end the live session."
            )
            return
        }

        markStopped(id)
        toast.success("Live session ended")
    }

    const kickMember = async (id, userId) => {
        try {
            await api.post(`/boards/${id}/kick`, { userId }, { headers })
        } catch {
            toast.error("Couldn't remove that person. Try again.")
        }
    }

    return {
        elements, setElements, workspaces, activeId,
        selectWorkspace,
        createWorkspace, renameWorkspace,
        deleteWorkspace, dropWorkspace, shareWorkspace, stopSharing, markStopped, kickMember, syncPending
    }
}

export { useWorkspaces }