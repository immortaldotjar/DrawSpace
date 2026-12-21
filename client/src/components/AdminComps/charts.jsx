import {
    ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LabelList
} from "recharts"

const COLORS = [
    "var(--color-note-yellow)",
    "var(--color-note-blue)",
    "var(--color-note-pink)",
    "var(--color-note-peach)",
    "var(--color-note-lilac)",
]

const axis = { tick: { fill: "var(--color-cream)", fontSize: 12 }, axisLine: false, tickLine: false }
const grid = { stroke: "var(--color-cream)", strokeOpacity: 0.12 }
const cursor = { fill: "var(--color-cream)", fillOpacity: 0.08 }

const formatDay = (day) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" })

const titleCase = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const plain = (value) => value

const ChartTooltip = ({ active, payload, label, color, format = plain, labelFormat = plain }) => {
    if (!active || !payload?.length) return null

    return (
        <div className="rounded-[5px] border border-white/15 bg-dark px-sm py-xs text-xs text-cream shadow-lg">
            {label !== undefined && <p className="mb-1 text-cream/70">{labelFormat(label)}</p>}

            {payload.map((item) => (
                <p key={item.name} className="row-sm">
                    <span className="size-2 rounded-full" style={{ backgroundColor: item.payload.fill ?? color }} />
                    {titleCase(String(item.name))}
                    <b className="ml-auto">{format(item.value)}</b>
                </p>
            ))}
        </div>
    )
}

const Empty = () => <p className="h-full grid place-items-center text-sm text-cream/70">No data yet</p>

const TrendArea = ({ data, xKey = "day", yKey = "count", name = "Count", color = "var(--color-note-yellow)", xFormat = formatDay, format = plain, interval = 4 }) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} {...grid} />
                <XAxis dataKey={xKey} interval={interval} tickFormatter={xFormat} {...axis} />
                <YAxis allowDecimals={false} tickFormatter={format} {...axis} />
                <Tooltip content={<ChartTooltip color={color} format={format} labelFormat={xFormat} />} cursor={{ stroke: "currentColor", strokeOpacity: 0.3 }} />
                <Area type="monotone" dataKey={yKey} name={name} stroke={color} strokeWidth={2} fill={color} fillOpacity={0.14} isAnimationActive={false} activeDot={{ r: 4, strokeWidth: 0, fill: color }} />
            </AreaChart>
        </ResponsiveContainer>
    )
}

const DayBars = ({ data, color = "var(--color-note-blue)" }) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} {...grid} />
                <XAxis dataKey="day" interval={4} tickFormatter={formatDay} {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip content={<ChartTooltip color={color} labelFormat={formatDay} />} cursor={cursor} />
                <Bar dataKey="count" name="Count" fill={color} radius={[4, 4, 0, 0]} maxBarSize={14} />
            </BarChart>
        </ResponsiveContainer>
    )
}

const RankBars = ({ data, valueKey, name, color = "var(--color-note-pink)", format = plain }) => {
    return data.length === 0 ? <Empty /> : (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={80} {...axis} />
                <Tooltip content={<ChartTooltip color={color} format={format} />} cursor={cursor} />
                <Bar dataKey={valueKey} name={name} fill={color} radius={4} barSize={14} background={{ fill: "var(--color-note-lilac)", fillOpacity: 0.18, radius: 4 }}>
                    <LabelList dataKey={valueKey} position="right" formatter={format} fill="var(--color-cream)" fontSize={12} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    )
}

const Distribution = ({ data, valueKey, name, color = "var(--color-note-peach)", format = plain }) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 16, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} {...grid} />
                <XAxis dataKey="label" {...axis} />
                <YAxis allowDecimals={false} {...axis} />
                <Tooltip content={<ChartTooltip color={color} format={format} />} cursor={cursor} />
                <Bar dataKey={valueKey} name={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={40}>
                    <LabelList dataKey={valueKey} position="top" fill="var(--color-cream)" fontSize={12} />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    )
}

const Donut = ({ data, nameKey, valueKey, centerLabel }) => {
    const total = data.reduce((sum, row) => sum + row[valueKey], 0)
    const rows = data.map((row, i) => ({ ...row, fill: COLORS[i % COLORS.length] }))

    if (total === 0) return <Empty />

    return (
        <div className="h-full flex items-center justify-center gap-xl">
            <div className="relative h-full aspect-square">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={rows} nameKey={nameKey} dataKey={valueKey} innerRadius="68%" outerRadius="95%" cornerRadius={6} paddingAngle={3} stroke="none">
                            {rows.map((row) => <Cell key={row[nameKey]} fill={row.fill} />)}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 grid place-items-center pointer-events-none">
                    <div className="text-center">
                        <p className="text-2xl font-semibold text-cream">{total}</p>
                        <p className="text-xs text-cream/70">{centerLabel}</p>
                    </div>
                </div>
            </div>

            <ul className="flex flex-col gap-sm text-sm min-w-28">
                {rows.map((row) => (
                    <li key={row[nameKey]} className="row-sm">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: row.fill }} />
                        <span className="flex-1 text-cream/80">{titleCase(row[nameKey])}</span>
                        <span className="text-cream">{Math.round((row[valueKey] / total) * 100)}%</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export { TrendArea, DayBars, RankBars, Distribution, Donut }