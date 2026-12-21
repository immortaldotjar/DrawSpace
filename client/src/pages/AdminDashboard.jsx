import { useCallback, useState } from "react"
import { Navigate, useNavigate } from "react-router"
import {
    RefreshCw as Refresh,
    LogOut as Logout,
    LayoutDashboard,
    HardDrive,
    Activity,
    ShieldAlert,
    Users,
} from "@sketchyicons/react"
import UserManagement from "../components/AdminComps/UserManagement"
import { OverviewPanel, StoragePanel, LivePanel, SecurityPanel } from "../components/AdminComps/StatsPanels"
import { clearAdminToken, getAdminToken, useAdminStats, useAdminLive } from "../hooks/useAdmin"

const TABS = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "storage", label: "Storage", icon: HardDrive },
    { key: "live", label: "Live", icon: Activity },
    { key: "security", label: "Security", icon: ShieldAlert },
    { key: "users", label: "Users", icon: Users },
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

    const activeTab = TABS.find((item) => item.key === tab)
    const today = new Intl.DateTimeFormat("en", {
        weekday: "short",
        month: "short",
        day: "numeric",
    }).format(new Date())

    return (
        <div className="min-h-screen bg-ink text-cream">
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-20 border-r border-white/10 bg-ink py-lg md:flex md:flex-col">
                <button
                    onClick={() => setTab("overview")}
                    className="mx-auto grid size-10 place-items-center rounded-[5px] bg-accent text-sm font-bold text-ink"
                    title="DrawSpace overview"
                >
                    DS
                </button>

                <nav className="mt-xl flex flex-col items-center gap-xs" aria-label="Admin sections">
                    {TABS.map((item) => {
                        const Icon = item.icon
                        return (
                            <button
                                key={item.key}
                                onClick={() => setTab(item.key)}
                                className={`group relative grid size-12 place-items-center rounded-[5px] transition ${
                                    tab === item.key
                                        ? "bg-cream text-ink"
                                        : "text-cream/50 hover:bg-white/8 hover:text-cream"
                                }`}
                                title={item.label}
                                aria-label={item.label}
                            >
                                <Icon className="size-5" />
                                <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-[4px] border border-white/10 bg-ink px-xs py-1 text-xs text-cream group-hover:block">
                                    {item.label}
                                </span>
                            </button>
                        )
                    })}
                </nav>
            </aside>

            <main className="md:ml-20">
                <header className="sticky top-0 z-10 border-b border-white/10 bg-ink/95 px-md py-sm backdrop-blur-md md:px-xl">
                    <div className="mx-auto flex max-w-[1450px] items-center justify-between gap-md">
                        <div className="min-w-0">
                            <p className="text-xs uppercase tracking-[0.18em] text-accent/70">{today}</p>
                            <h1 className="font-hand text-3xl leading-none text-cream md:text-4xl">
                                {activeTab.label}
                            </h1>
                        </div>

                        <div className="flex items-center gap-xs">
                            <button onClick={reload} disabled={loading} className="flex h-10 items-center gap-xs rounded-[5px] border border-white/10 px-sm text-sm text-cream hover:bg-white/8 disabled:opacity-50">
                                <Refresh className={loading ? "animate-spin" : ""} />
                                <span className="hidden sm:inline">Refresh</span>
                            </button>
                            <button onClick={handleSignout} className="grid size-10 place-items-center rounded-[5px] border border-white/10 text-cream/70 hover:bg-white/8 hover:text-cream" title="Sign out" aria-label="Sign out">
                                <Logout />
                            </button>
                        </div>
                    </div>
                </header>

                <nav className="flex gap-xs overflow-x-auto border-b border-white/10 px-md py-sm md:hidden" aria-label="Admin sections">
                    {TABS.map((item) => (
                        <button
                            key={item.key}
                            onClick={() => setTab(item.key)}
                            className={`shrink-0 rounded-[5px] px-sm py-xs text-xs uppercase tracking-wider ${
                                tab === item.key ? "bg-note-yellow text-ink" : "border border-white/10 text-cream/60"
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="mx-auto flex max-w-[1450px] flex-col gap-md p-md md:p-xl">
                    {error && <p className="border-l-4 border-note-pink bg-note-pink/10 px-md py-sm text-sm text-note-pink">{error}</p>}
                    {loading && !stats && (
                        <div className="grid min-h-64 place-items-center rounded-[5px] border border-white/10 bg-white/[0.02] text-sm text-cream/50">
                            Loading dashboard...
                        </div>
                    )}

                    {stats && tab === "overview" && <OverviewPanel stats={stats} />}
                    {stats && tab === "storage" && <StoragePanel stats={stats} />}
                    {stats && tab === "security" && <SecurityPanel stats={stats} live={live} />}
                    {tab === "live" && <LivePanel live={live} error={liveError} />}
                    {tab === "users" && <UserManagement onExpired={handleExpired} />}
                </div>
            </main>
        </div>
    )
}

export default AdminDashboard