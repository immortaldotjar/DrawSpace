import { Navigate, useNavigate } from "react-router"
import Button from "../components/Button"
import StatCard from "../components/AdminComps/StatCard"
import ChartCard from "../components/AdminComps/ChartCard"
import { DayLine, DayBars, RankBars, Distribution, Donut } from "../components/AdminComps/charts"
import { clearAdminToken, useAdminStats } from "../hooks/useAdmin"

const AdminDashboard = () => {
    const navigate = useNavigate()
    const { stats, loading, error, expired, reload } = useAdminStats()

    if (expired) return <Navigate to="/admin/login" replace />

    const handleSignout = () => {
        clearAdminToken()
        navigate("/admin/login")
    }

    return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100 p-lg flex flex-col gap-lg">
            <header className="row-sm justify-between">
                <div>
                    <h1 className="font-hand text-3xl">DrawSpace Admin</h1>
                    <p className="text-sm text-muted">Usage overview</p>
                </div>

                <div className="row-sm">
                    <Button onClick={reload}>Refresh</Button>
                    <Button onClick={handleSignout}>Sign out</Button>
                </div>
            </header>

            {error && <p className="text-sm text-red-400">{error}</p>}

            {loading && !stats && <p className="text-sm text-muted">Loading...</p>}

            {stats && (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-md">
                        <StatCard label="Total users" value={stats.totals.users} />
                        <StatCard label="Total boards" value={stats.totals.boards} />
                        <StatCard label="Boards per user" value={stats.totals.avgBoards} />
                        <StatCard label="Shared boards" value={stats.totals.sharedBoards} />
                        <StatCard label="Shapes drawn" value={stats.totals.shapes} />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-md">
                        <ChartCard title="New users (last 30 days)">
                            <DayLine data={stats.signups} />
                        </ChartCard>

                        <ChartCard title="Boards created (last 30 days)">
                            <DayBars data={stats.boardsCreated} />
                        </ChartCard>

                        <ChartCard title="Boards per user (top 10)">
                            <RankBars data={stats.topUsers} />
                        </ChartCard>

                        <ChartCard title="Users by number of boards">
                            <Distribution data={stats.distribution} />
                        </ChartCard>

                        <ChartCard title="Shapes by type">
                            <Donut data={stats.shapes} nameKey="type" valueKey="count" />
                        </ChartCard>

                        <ChartCard title="Private vs shared boards">
                            <Donut data={stats.sharing} nameKey="name" valueKey="value" />
                        </ChartCard>
                    </div>
                </>
            )}
        </div>
    )
}

export default AdminDashboard