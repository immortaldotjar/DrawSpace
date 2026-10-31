import { useSyncStatus } from "../../hooks/useSyncStatus"

const getStatus = (online, pendingCount) => {
    if (!online) {
        return { label: pendingCount ? `Offline · ${pendingCount} unsynced` : "Offline", dot: "bg-amber-400" }
    }
    if (pendingCount) return { label: "Syncing...", dot: "bg-sky-400" }
    return { label: "Synced", dot: "bg-green-400" }
}

const SyncStatus = () => {
    const { online, pendingCount } = useSyncStatus()
    const { label, dot } = getStatus(online, pendingCount)

    return (
        <div className="fixed bottom-sm left-sm surface panel row-sm px-sm shadow-panel z-10 text-xs text-white/70">
            <span className={`w-2 h-2 rounded-full ${dot}`} />
            {label}
        </div>
    )
}

export default SyncStatus