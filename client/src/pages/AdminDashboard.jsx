import { useCallback, useState } from "react"
import { Navigate, useNavigate } from "react-router"
import { RefreshCw as Refresh, LogOut as Logout } from "@sketchyicons/react"
import UserManagement from "../components/AdminComps/UserManagement"
import { OverviewPanel, StoragePanel, LivePanel, SecurityPanel } from "../components/AdminComps/StatsPanels"
import { formatUptime } from "../components/AdminComps/format"
import { clearAdminToken, getAdminToken, useAdminStats, useAdminLive } from "../hooks/useAdmin"

const TABS = [
    { key: "overview", label: "Overview" },
    { key: "storage", label: "Storage" },
    { key: "live", label: "Live" },
    { key: "security", label: "Security" },
    { key: "users", label: "Users" },
]

const WATCHES_LIVE = ["live", "security"]

const AdminDashboard = () => {
    const navigate = useNavigate()
    const [expired, setExpired] = useState(!getAdminToken())
    const [tab, setTab] = useState("overview")

    const handleExpired = useCallback(() => setExpired(true), [])

    const { stats, loading, error, reload } = useAdminStats(handleExpired)
    const { live, error: liveError } = useAdminLive(handleExpired, WATCHES_LIVE.includes(tab))

    if (expired) return <Navigate to="/admin/login" replace />

    const handleSignout = () => {
        clearAdminToken()
        navigate("/admin/login")
    }

    return (
        <div className="min-h-screen bg-dark text-cream p-lg flex flex-col gap-lg">
            <header className="row-sm justify-between flex-wrap">
                <div>
                    <h1 className="font-hand text-3xl text-cream">DrawSpace Admin</h1>
                    {live && <p className="text-sm text-cream/70">Up {formatUptime(live.uptime)}</p>}
                </div>

                <div className="row-sm">
                    <button onClick={reload} className="row-sm rounded-md bg-note-yellow px-md py-sm text-sm text-dark transition-colors hover:bg-note-peach">
                        <Refresh /> Refresh
                    </button>
                    <button onClick={handleSignout} className="row-sm rounded-md border border-white/15 bg-dark px-md py-sm text-sm text-cream transition-colors hover:bg-white/10">
                        <Logout /> Sign out
                    </button>
                </div>
            </header>

            <nav className="row-sm flex-wrap border border-white/10 rounded-md bg-dark p-xs gap-xs">
                {TABS.map((item) => (
                    <button
                        key={item.key}
                        onClick={() => setTab(item.key)}
                        className={`rounded-md px-md py-xs text-sm transition-colors ${tab === item.key ? "bg-note-yellow text-dark" : "text-cream/70 hover:bg-white/10 hover:text-cream"}`}
                    >
                        {item.label}
                    </button>
                ))}
            </nav>

            {error && <p className="text-sm text-note-pink">{error}</p>}

            {loading && !stats && <p className="text-sm text-cream/70">Loading...</p>}

            {stats && tab === "overview" && <OverviewPanel stats={stats} />}
            {stats && tab === "storage" && <StoragePanel stats={stats} />}
            {stats && tab === "security" && <SecurityPanel stats={stats} live={live} />}
            {tab === "live" && <LivePanel live={live} error={liveError} />}
            {tab === "users" && <UserManagement onExpired={handleExpired} />}
        </div>
    )
}

export default AdminDashboard