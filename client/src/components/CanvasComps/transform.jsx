import { getBoundingBox, getCenter, rotatePoint } from "./geometry"

const HANDLE_PAD = 6
const ROTATE_OFFSET = 26
const HIT_RADIUS = 9
const MIN_SIZE = 4
const MIN_FONT = 8
const MIN_STICKY = 80
const SNAP = Math.PI / 12

const HANDLES = [
    { name: "nw", hx: -1, hy: -1 },
    { name: "n", hx: 0, hy: -1 },
    { name: "ne", hx: 1, hy: -1 },
    { name: "e", hx: 1, hy: 0 },
    { name: "se", hx: 1, hy: 1 },
    { name: "s", hx: 0, hy: 1 },
    { name: "sw", hx: -1, hy: 1 },
    { name: "w", hx: -1, hy: 0 },
]

const getHandlePoints = (box, scale) => {
    const pad = HANDLE_PAD / scale
    const left = box.minX - pad
    const right = box.maxX + pad
    const top = box.minY - pad
    const bottom = box.maxY + pad
    const center = getCenter(box)

    const points = HANDLES.map(({ name, hx, hy }) => ({
        name,
        x: hx === -1 ? left : hx === 1 ? right : center.x,
        y: hy === -1 ? top : hy === 1 ? bottom : center.y,
    }))

    return [...points, { name: "rotate", x: center.x, y: top - ROTATE_OFFSET / scale }]
}

const hitHandle = (el, x, y, scale) => {
    const box = getBoundingBox(el)
    const center = getCenter(box)
    const local = rotatePoint(x, y, center.x, center.y, -(el.angle ?? 0))
    const reach = HIT_RADIUS / scale

    const hit = getHandlePoints(box, scale).find(
        (point) => Math.abs(local.x - point.x) <= reach && Math.abs(local.y - point.y) <= reach
    )

    return hit?.name ?? null
}

const getHandleCursor = (name, angle = 0) => {
    if (name === "rotate") return "grab"

    const handle = HANDLES.find((item) => item.name === name)
    const degrees = ((Math.atan2(handle.hy, handle.hx) + angle) * 180) / Math.PI
    const index = ((Math.round(degrees / 45) % 8) + 8) % 8

    return ["ew-resize", "nwse-resize", "ns-resize", "nesw-resize"][index % 4]
}

const mapElement = (el, from, to) => {
    const width = from.maxX - from.minX
    const height = from.maxY - from.minY
    const sx = width ? (to.maxX - to.minX) / width : 1
    const sy = height ? (to.maxY - to.minY) / height : 1

    const mapX = (value) => to.minX + (value - from.minX) * sx
    const mapY = (value) => to.minY + (value - from.minY) * sy

    if (el.type === "pencil") {
        return { ...el, points: el.points.map((p) => ({ x: mapX(p.x), y: mapY(p.y) })) }
    }

    if (el.type === "text") {
        const scale = width ? (to.maxX - to.minX) / width : 1
        return { ...el, x: to.minX, y: to.minY, fontSize: Math.max(MIN_FONT, Math.round(el.fontSize * scale)) }
    }

    return { ...el, x1: mapX(el.x1), y1: mapY(el.y1), x2: mapX(el.x2), y2: mapY(el.y2) }
}

const resizeElement = (start, name, x, y) => {
    const handle = HANDLES.find((item) => item.name === name)
    const box = getBoundingBox(start)
    const center = getCenter(box)
    const angle = start.angle ?? 0
    const pointer = rotatePoint(x, y, center.x, center.y, -angle)
    const min = start.type === "sticky" ? MIN_STICKY : MIN_SIZE

    let { minX, minY, maxX, maxY } = box

    if (handle.hx === -1) minX = Math.min(pointer.x, maxX - min)
    if (handle.hx === 1) maxX = Math.max(pointer.x, minX + min)
    if (handle.hy === -1) minY = Math.min(pointer.y, maxY - min)
    if (handle.hy === 1) maxY = Math.max(pointer.y, minY + min)

    if (start.type === "text") {
        const oldWidth = box.maxX - box.minX
        const oldHeight = box.maxY - box.minY
        const factor = handle.hx !== 0 ? (maxX - minX) / oldWidth : (maxY - minY) / oldHeight

        if (handle.hx === -1) minX = box.maxX - oldWidth * factor
        else maxX = box.minX + oldWidth * factor

        if (handle.hy === -1) minY = box.maxY - oldHeight * factor
        else maxY = box.minY + oldHeight * factor
    }

    const local = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
    const world = rotatePoint(local.x, local.y, center.x, center.y, angle)
    const halfWidth = (maxX - minX) / 2
    const halfHeight = (maxY - minY) / 2

    const next = {
        minX: world.x - halfWidth,
        maxX: world.x + halfWidth,
        minY: world.y - halfHeight,
        maxY: world.y + halfHeight,
    }

    return mapElement(start, box, next)
}

const rotateElement = (start, x, y, snap) => {
    const center = getCenter(getBoundingBox(start))
    const raw = Math.atan2(y - center.y, x - center.x) + Math.PI / 2
    const angle = snap ? Math.round(raw / SNAP) * SNAP : raw

    return { ...start, angle: ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) }
}

export {
    HANDLE_PAD, MIN_STICKY, HANDLES,
    getHandlePoints, hitHandle, getHandleCursor, resizeElement, rotateElement,
}
