import {
    ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend
} from "recharts"
import { COLORS } from "../CanvasComps/styleOptions"

const [, RED, GREEN, BLUE, ORANGE] = COLORS

const axis = { tick: { fill: "currentColor", fontSize: 12 }, stroke: "currentColor", tickLine: false }

const tooltip = {
    contentStyle: { background: "var(--color-dark)", border: "1px solid currentColor", borderRadius: 8, color: "white" },
    labelStyle: { color: "white" },
    itemStyle: { color: "white" },
    cursor: { fill: "currentColor", fillOpacity: 0.1 },
}

const Empty = () => <p className="h-full grid place-items-center text-sm text-muted">No data yet</p>

const DayLine = ({ data, color = BLUE }) => (
    <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="currentColor" strokeOpacity={0.15} vertical={false} />
            <XAxis dataKey="day" interval={4} tickFormatter={(day) => day.slice(5)} {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip {...tooltip} />
            <Line type="monotone" dataKey="count" name="Count" stroke={color} strokeWidth={2} dot={false} />
        </LineChart>
    </ResponsiveContainer>
)

const DayBars = ({ data, color = GREEN }) => (
    <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="currentColor" strokeOpacity={0.15} vertical={false} />
            <XAxis dataKey="day" interval={4} tickFormatter={(day) => day.slice(5)} {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip {...tooltip} />
            <Bar dataKey="count" name="Count" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
    </ResponsiveContainer>
)

const RankBars = ({ data }) =>
    data.length === 0 ? <Empty /> : (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid stroke="currentColor" strokeOpacity={0.15} horizontal={false} />
                <XAxis type="number" allowDecimals={false} {...axis} />
                <YAxis type="category" dataKey="name" width={90} {...axis} />
                <Tooltip {...tooltip} />
                <Bar dataKey="boards" name="Boards" fill={ORANGE} radius={[0, 4, 4, 0]} />
            </BarChart>
        </ResponsiveContainer>
    )

const Distribution = ({ data }) => (
    <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="currentColor" strokeOpacity={0.15} vertical={false} />
            <XAxis dataKey="label" {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip {...tooltip} />
            <Bar dataKey="users" name="Users" fill={RED} radius={[4, 4, 0, 0]} />
        </BarChart>
    </ResponsiveContainer>
)

const Donut = ({ data, nameKey, valueKey }) =>
    data.reduce((sum, row) => sum + row[valueKey], 0) === 0 ? <Empty /> : (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie data={data} nameKey={nameKey} dataKey={valueKey} innerRadius="55%" outerRadius="80%" stroke="none" paddingAngle={2}>
                    {data.map((row, i) => <Cell key={row[nameKey]} fill={COLORS[(i + 1) % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltip} />
                <Legend iconType="circle" formatter={(name) => <span className="text-neutral-300">{name}</span>} />
            </PieChart>
        </ResponsiveContainer>
    )

export { DayLine, DayBars, RankBars, Distribution, Donut }