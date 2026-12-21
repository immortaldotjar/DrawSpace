import {
    Users, Layers, Share2 as Share, HardDrive as Drive, Activity,
    CalendarDays as Calendar, FileWarning as Warning, Link, ShieldAlert as Shield, Trash2 as Trash,
    ChartBar as Average,
} from "@sketchyicons/react"
import StatCard from "./StatCard"
import ChartCard from "./ChartCard"
import ListCard from "./ListCard"
import { TrendArea, DayBars, RankBars, Distribution, Donut } from "./charts"
import { formatBytes, formatNumber, formatTime } from "./format"

const [YELLOW, BLUE, PINK, PEACH, LILAC] = [
    "var(--color-note-yellow)",
    "var(--color-note-blue)",
    "var(--color-note-pink)",
    "var(--color-note-peach)",
    "var(--color-note-lilac)",
]

const SOURCES = {
    signin: "Sign in",
    signup: "Sign up",
    join: "Invite join",
    admin: "Admin login",
    socket: "Live sync flood",
}

const OverviewPanel = ({ stats }) => {
    const { totals, activity, sharing, boards } = stats

    return (
        <>
            <div className="grid grid-cols-2 gap-md xl:grid-cols-4">
                <StatCard label="Total users" value={formatNumber(totals.users)} icon={<Users />} accent={BLUE} />
                <StatCard label="Total boards" value={formatNumber(totals.boards)} icon={<Layers />} accent={BLUE} />
                <StatCard label="Daily active" value={formatNumber(activity.dau)} icon={<Activity />} accent={YELLOW} />
                <StatCard label="Monthly active" value={formatNumber(activity.mau)} icon={<Calendar />} accent={PINK} />
            </div>

            <div className="grid grid-cols-2 gap-md lg:grid-cols-4">
                <StatCard label="Created today" value={formatNumber(boards.createdToday)} icon={<Average />} accent={BLUE} />
                <StatCard label="Board lifespan" value={`${boards.avgLifespanDays}d`} icon={<Calendar />} accent={PEACH} />
                <StatCard label="Shared boards" value={formatNumber(totals.sharedBoards)} icon={<Share />} accent={LILAC} />
                <StatCard label="Invite reach" value={`${sharing.reach}%`} icon={<Link />} accent={YELLOW} />
            </div>

            <div className="grid grid-cols-1 gap-md lg:grid-cols-12">
                <ChartCard title="New users" className="lg:col-span-7">
                    <TrendArea data={stats.signups} />
                </ChartCard>

                <ChartCard title="Boards created" className="lg:col-span-5">
                    <DayBars data={stats.boardsCreated} />
                </ChartCard>

                <ChartCard title="Boards per user" className="lg:col-span-5">
                    <RankBars data={stats.boardsByUser} valueKey="boards" name="Boards" />
                </ChartCard>

                <ChartCard title="Users by number of boards" className="lg:col-span-7">
                    <Distribution data={stats.distribution} valueKey="users" name="Users" />
                </ChartCard>

                <ChartCard title="Private vs shared boards" className="lg:col-span-6">
                    <Donut data={sharing.boards} nameKey="name" valueKey="value" centerLabel="boards" />
                </ChartCard>

                <ChartCard title="Solo vs collaborative boards" className="lg:col-span-6">
                    <Donut data={sharing.collaboration} nameKey="name" valueKey="value" centerLabel="boards" />
                </ChartCard>
            </div>
        </>
    )
}

const StoragePanel = ({ stats }) => {
    const { totals, boards } = stats

    return (
        <>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-md">
                <StatCard label="Storage used" value={formatBytes(totals.storage)} icon={<Drive />} accent={BLUE} />
                <StatCard label="Average board" value={formatBytes(totals.avgBoardBytes)} icon={<Average />} accent={LILAC} />
                <StatCard
                    label="Bloated boards"
                    value={formatNumber(boards.bloated.count)}
                    icon={<Warning />}
                    accent={PINK}
                />
                <StatCard label="Empty boards" value={formatNumber(boards.cleanup.empty)} icon={<Trash />} accent={YELLOW} />
                <StatCard label="Stale boards" value={formatNumber(boards.cleanup.stale)} icon={<Trash />} accent={PEACH} />
            </div>

            <div className="grid grid-cols-1 gap-md lg:grid-cols-12">
                <ChartCard title="Storage per user" className="lg:col-span-7">
                    <RankBars data={stats.storageByUser} valueKey="bytes" name="Size" color={BLUE} format={formatBytes} />
                </ChartCard>

                <ChartCard title="Boards by size" className="lg:col-span-5">
                    <Distribution data={stats.sizeBuckets} valueKey="boards" name="Boards" color={BLUE} />
                </ChartCard>
            </div>

            <ListCard
                title="Largest boards"
                empty="No boards yet"
                rows={stats.largestBoards.map((board, i) => ({
                    label: `${board.name} #${i + 1}`,
                    sub: `${board.owner} - ${formatNumber(board.elements)} elements`,
                    value: formatBytes(board.bytes),
                }))}
            />
        </>
    )
}

const LivePanel = ({ live, error }) => {
    if (!live) return <p className={`text-sm ${error ? "text-note-pink" : "text-cream/70"}`}>{error || "Loading..."}</p>

    const now = live.history.at(-1) ?? { rss: 0, heap: 0, cpu: 0, ops: 0, rooms: 0, clients: 0 }

    return (
        <>
            {error && <p className="text-sm text-note-pink">{error}</p>}

            <div className="grid grid-cols-2 lg:grid-cols-6 gap-md">
                <StatCard label="Active rooms" value={now.rooms} icon={<Layers />} accent={BLUE} />
                <StatCard label="Connected clients" value={now.clients} icon={<Users />} accent={LILAC} />
                <StatCard label="Memory" value={`${now.rss} MB`} icon={<Drive />} accent={PEACH} />
                <StatCard label="CPU" value={`${now.cpu}%`} icon={<Activity />} accent={PINK} />
                <StatCard
                    label="Sync latency"
                    value={live.latency.samples ? `${live.latency.avg} ms` : "-"}
                    icon={<Average />}
                    accent={YELLOW}
                />
                <StatCard label="Sync load" value={`${now.ops}/s`} icon={<Share />} accent={PEACH} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-md">
                <ChartCard title="Memory">
                    <TrendArea data={live.history} xKey="at" yKey="rss" name="MB" color={PEACH} xFormat={formatTime} interval={11} />
                </ChartCard>

                <ChartCard title="CPU">
                    <TrendArea data={live.history} xKey="at" yKey="cpu" name="CPU %" color={PINK} xFormat={formatTime} interval={11} />
                </ChartCard>

                <ChartCard title="Sync load">
                    <TrendArea data={live.history} xKey="at" yKey="ops" name="Updates/s" color={BLUE} xFormat={formatTime} interval={11} />
                </ChartCard>

                <ChartCard title="Connected clients">
                    <TrendArea data={live.history} xKey="at" yKey="clients" name="Clients" color={BLUE} xFormat={formatTime} interval={11} />
                </ChartCard>
            </div>

            <ListCard
                title="Heaviest live rooms"
                empty="No live sessions right now"
                rows={live.rooms.map((room) => ({
                    label: `${room.name} (${room.id.slice(-4)})`,
                    sub: `${room.users} ${room.users === 1 ? "person" : "people"} - ${formatNumber(room.elements)} elements`,
                    value: formatBytes(room.bytes),
                }))}
            />
        </>
    )
}

const SecurityPanel = ({ stats, live }) => {
    const blocked = live?.blocked

    return (
        <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-md">
                <StatCard label="Live invite links" value={formatNumber(stats.sharing.liveLinks)} icon={<Link />} accent={PEACH} />
                <StatCard label="Blocked requests" value={blocked ? formatNumber(blocked.total) : "-"} icon={<Shield />} accent={PINK} />
                <StatCard label="Rapid creators" value={stats.boards.rapidCreators.length} icon={<Layers />} accent={BLUE} />
                <StatCard label="Bloated boards" value={formatNumber(stats.boards.bloated.count)} icon={<Warning />} accent={LILAC} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
                <ListCard
                    title="Blocked by endpoint"
                    empty="Nothing blocked"
                    rows={(blocked?.bySource ?? []).map((item) => ({ label: SOURCES[item.name] ?? item.name, value: item.count }))}
                />

                <ListCard
                    title="Top blocked IPs"
                    empty="Nothing blocked"
                    rows={(blocked?.topIps ?? []).map((item) => ({ label: item.name, value: item.count }))}
                />

                <ListCard
                    title="Rapid board creators"
                    empty="No one is creating boards unusually fast"
                    rows={stats.boards.rapidCreators.map((item) => ({ label: item.name, value: `${item.count} boards` }))}
                />
            </div>
        </>
    )
}

export { OverviewPanel, StoragePanel, LivePanel, SecurityPanel }