import { useEffect, useState } from "react"
import { PENDING_EVENT, getPending } from "../components/WorkspaceComps/boardStorage"

const useSyncStatus = () => {
    const [online, setOnline] = useState(navigator.onLine)
    const [pendingCount, setPendingCount] = useState(() => getPending().length)

    useEffect(() => {
        const updateOnline = () => setOnline(navigator.onLine)
        const updatePending = () => setPendingCount(getPending().length)

        window.addEventListener("online", updateOnline)
        window.addEventListener("offline", updateOnline)
        window.addEventListener(PENDING_EVENT, updatePending)

        return () => {
            window.removeEventListener("online", updateOnline)
            window.removeEventListener("offline", updateOnline)
            window.removeEventListener(PENDING_EVENT, updatePending)
        }
    }, [])

    return { online, pendingCount }
}

export { useSyncStatus }