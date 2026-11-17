const KB = 1024
const MB = KB * 1024
const DAY = 24 * 60 * 60 * 1000

const BLOATED_ELEMENTS = 5000
const BLOATED_BYTES = MB
const STALE_DAYS = 90
const RAPID_CREATE = 5

const SIZE_BUCKETS = [
    { label: "<10 KB", max: 10 * KB },
    { label: "10-100 KB", max: 100 * KB },
    { label: "100 KB-1 MB", max: MB },
    { label: "1-5 MB", max: 5 * MB },
    { label: "5 MB+", max: Infinity },
]

const sumBy = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0)

const analyzeBoards = (rows, names, now = Date.now()) => {
    const nameOf = (id) => names.get(String(id)) ?? "Deleted user"

    const perUser = new Map()
    const recent = new Map()

    rows.forEach((row) => {
        const key = String(row.user)
        const entry = perUser.get(key) ?? { name: nameOf(key), boards: 0, bytes: 0 }
        entry.boards += 1
        entry.bytes += row.bytes
        perUser.set(key, entry)

        if (now - new Date(row.createdAt) < DAY) recent.set(key, (recent.get(key) ?? 0) + 1)
    })

    const users = [...perUser.values()]
    const bloated = rows.filter((row) => row.elements > BLOATED_ELEMENTS || row.bytes > BLOATED_BYTES)
    const shared = rows.filter((row) => row.linked || row.members > 0)
    const lifespans = rows.map((row) => new Date(row.updatedAt) - new Date(row.createdAt))
    const collaborative = rows.filter((row) => row.members > 0)

    return {
        storage: sumBy(rows, (row) => row.bytes),
        avgBoardBytes: rows.length ? Math.round(sumBy(rows, (row) => row.bytes) / rows.length) : 0,
        shared: shared.length,
        liveLinks: rows.filter((row) => row.linked).length,
        sizeBuckets: SIZE_BUCKETS.map(({ label, max }, i) => ({
            label,
            boards: rows.filter((row) => row.bytes < max && row.bytes >= (SIZE_BUCKETS[i - 1]?.max ?? 0)).length,
        })),
        largestBoards: [...rows]
            .sort((a, b) => b.bytes - a.bytes)
            .slice(0, 10)
            .map((row) => ({ name: row.name, owner: nameOf(row.user), bytes: row.bytes, elements: row.elements })),
        storageByUser: [...users].sort((a, b) => b.bytes - a.bytes).slice(0, 10).map(({ name, bytes }) => ({ name, bytes })),
        boardsByUser: [...users].sort((a, b) => b.boards - a.boards).slice(0, 10).map(({ name, boards }) => ({ name, boards })),
        boardsPerUser: users.map((user) => user.boards),
        bloated: {
            count: bloated.length,
            elementLimit: BLOATED_ELEMENTS,
            byteLimit: BLOATED_BYTES,
        },
        collaboration: [
            { name: "Solo", value: rows.length - collaborative.length },
            { name: "Collaborative", value: collaborative.length },
        ],
        avgCollaborators: collaborative.length ? Math.round((sumBy(collaborative, (row) => row.members) / collaborative.length) * 10) / 10 : 0,
        avgLifespanDays: rows.length ? Math.round((sumBy(lifespans, (ms) => ms) / rows.length / DAY) * 10) / 10 : 0,
        createdToday: sumBy([...recent.values()], (count) => count),
        cleanup: {
            empty: rows.filter((row) => row.elements === 0).length,
            stale: rows.filter((row) => now - new Date(row.updatedAt) > STALE_DAYS * DAY).length,
            staleDays: STALE_DAYS,
        },
        rapidCreators: [...recent]
            .filter(([, count]) => count >= RAPID_CREATE)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([id, count]) => ({ name: nameOf(id), count })),
    }
}

export { analyzeBoards }