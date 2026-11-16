const BOARDS_KEY = "drawspace_boards"
const PENDING_KEY = "drawspace_pending"

const PENDING_EVENT = "drawspace-pending"

const ACTIVE_KEY = "drawspace_boards_active"
const JOIN_KEY = "drawspace_join"

const boardKey = (id) => `drawspace_board_${id}`

const read = (key, fallback) => {
    try {
        const value = JSON.parse(localStorage.getItem(key))
        return value === null ? fallback : value
    } catch {
        return fallback
    }
}

const getBoards = () => read(BOARDS_KEY, [])

const saveBoards = (boards) => localStorage.setItem(BOARDS_KEY, JSON.stringify(boards))

const getBoardElements = (id) => read(boardKey(id), null)

const cacheBoard = (id, elements) => localStorage.setItem(boardKey(id), JSON.stringify(elements))

const notifyPending = () => window.dispatchEvent(new Event(PENDING_EVENT))

const getPending = () => read(PENDING_KEY, [])

const markPending = (id) => {
    const pending = getPending()
    if (pending.includes(id)) return
    localStorage.setItem(PENDING_KEY, JSON.stringify([...pending, id]))
    notifyPending()
}

const clearPending = (id) => {
    localStorage.setItem(PENDING_KEY, JSON.stringify(getPending().filter((item) => item !== id)))
    notifyPending()
}

const saveBoardEdit = (id, elements) => {
    const next = JSON.stringify(elements)
    if (localStorage.getItem(boardKey(id)) === next) return
    localStorage.setItem(boardKey(id), next)
    markPending(id)
}

const createBoardId = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, "0")).join("")

const clearBoardCache = () => {
    Object.keys(localStorage)
        .filter((key) => key.startsWith("drawspace_board") || key === PENDING_KEY)
        .forEach((key) => localStorage.removeItem(key))
    notifyPending()
}

const removeBoard = (id) => {
    localStorage.removeItem(boardKey(id))
    clearPending(id)
}

export {
    PENDING_EVENT,
    getBoards,
    saveBoards,
    getBoardElements,
    cacheBoard,
    getPending,
    markPending,
    clearPending,
    saveBoardEdit,
    createBoardId,
    clearBoardCache,
    removeBoard ,

    JOIN_KEY,
    ACTIVE_KEY,
    boardKey,
    BOARDS_KEY,
    PENDING_KEY,
}