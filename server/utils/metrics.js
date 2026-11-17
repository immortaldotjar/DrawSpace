const SAMPLE_MS = 5000
const HISTORY = 60
const LATENCY_KEEP = 200
const BLOCKED_KEEP = 500
const DAY = 24 * 60 * 60 * 1000

const state = {
    ops: 0,
    history: [],
    latencies: [],
    blocked: [],
    lastCpu: process.cpuUsage(),
    lastTime: Date.now(),
    source: () => ({ rooms: 0, clients: 0 }),
}

const round = (value) => Math.round(value * 10) / 10
const toMb = (bytes) => round(bytes / 1024 / 1024)

const keep = (list, limit) => {
    if (list.length > limit) list.shift()
}

const recordOps = (count) => {
    state.ops += count
}

const recordLatency = (ms) => {
    state.latencies.push(ms)
    keep(state.latencies, LATENCY_KEEP)
}

const recordBlocked = (source, ip) => {
    state.blocked.push({ source, ip: ip || "unknown", at: Date.now() })
    keep(state.blocked, BLOCKED_KEEP)
}

const sample = () => {
    const now = Date.now()
    const seconds = (now - state.lastTime) / 1000
    const cpu = process.cpuUsage(state.lastCpu)
    const memory = process.memoryUsage()
    const { rooms, clients } = state.source()

    state.history.push({
        at: now,
        rss: toMb(memory.rss),
        heap: toMb(memory.heapUsed),
        cpu: round(((cpu.user + cpu.system) / 1e6 / seconds) * 100),
        ops: round(state.ops / seconds),
        rooms,
        clients,
    })
    keep(state.history, HISTORY)

    state.ops = 0
    state.lastCpu = process.cpuUsage()
    state.lastTime = now
}

const startMetrics = (source) => {
    state.source = source
    sample()
    setInterval(sample, SAMPLE_MS).unref()
}

const tally = (items, key) => {
    const counts = new Map()
    items.forEach((item) => counts.set(item[key], (counts.get(item[key]) ?? 0) + 1))
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
}

const snapshot = () => {
    const sorted = [...state.latencies].sort((a, b) => a - b)
    const recent = state.blocked.filter((item) => item.at > Date.now() - DAY)

    return {
        history: state.history,
        latency: {
            samples: sorted.length,
            avg: sorted.length ? Math.round(sorted.reduce((sum, ms) => sum + ms, 0) / sorted.length) : 0,
            p95: sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] : 0,
        },
        blocked: {
            total: recent.length,
            bySource: tally(recent, "source"),
            topIps: tally(recent, "ip").slice(0, 8),
        },
        uptime: Math.round(process.uptime()),
    }
}

export { startMetrics, recordOps, recordLatency, recordBlocked, snapshot }