import { getTextSize } from "./text"

const getBoundingBox = (el) => {

    if (el.type === "text") {
        const { width, height } = getTextSize(el)
        return {
            minX: el.x,
            minY: el.y,
            maxX: el.x + width,
            maxY: el.y + height,
        }
    }


    if (el.type === "pencil") {
        const xs = el.points.map((p) => p.x)
        const ys = el.points.map((p) => p.y)
        return {
            minX: Math.min(...xs),
            minY: Math.min(...ys),
            maxX: Math.max(...xs),
            maxY: Math.max(...ys)
        }
    }
    return {
        minX: Math.min(el.x1, el.x2),
        minY: Math.min(el.y1, el.y2),
        maxX: Math.max(el.x1, el.x2),
        maxY: Math.max(el.y1, el.y2),
    }
}

const getCenter = (box) => ({ x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 })

const rotatePoint = (x, y, cx, cy, angle) => {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const dx = x - cx
    const dy = y - cy
    return { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos }
}

const toLocal = (el, x, y) => {
    if (!el.angle) return { x, y }
    const center = getCenter(getBoundingBox(el))
    return rotatePoint(x, y, center.x, center.y, -el.angle)
}

const getRotatedBounds = (el) => {
    const box = getBoundingBox(el)
    if (!el.angle) return box

    const center = getCenter(box)
    const corners = [
        [box.minX, box.minY],
        [box.maxX, box.minY],
        [box.maxX, box.maxY],
        [box.minX, box.maxY],
    ].map(([x, y]) => rotatePoint(x, y, center.x, center.y, el.angle))

    const xs = corners.map((p) => p.x)
    const ys = corners.map((p) => p.y)

    return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) }
}

const isPointInBox = (x, y, box) => {
    return x >= box.minX - 8 && x <= box.maxX + 8 && y >= box.minY - 8 && y <= box.maxY + 8
}

const findElementAtPoint = (elements, x, y) => {
    return [...elements].reverse().find((el) => {
        const point = toLocal(el, x, y)
        return isPointInBox(point.x, point.y, getBoundingBox(el))
    })
}

const boxIntersect = (a, b) => {
    return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY
}


const ELLIPSE_STEPS = 48

const distToSegment = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax
    const dy = by - ay
    const lengthSq = dx * dx + dy * dy
    const t = lengthSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq))
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

const distToPath = (x, y, path) =>
    path.length === 1
        ? Math.hypot(x - path[0].x, y - path[0].y)
        : Math.min(...path.slice(1).map((p, i) => distToSegment(x, y, path[i].x, path[i].y, p.x, p.y)))

const getOutline = (el) => {
    const box = getBoundingBox(el)

    if (el.type === "ellipse") {
        const cx = (box.minX + box.maxX) / 2
        const cy = (box.minY + box.maxY) / 2
        const rx = (box.maxX - box.minX) / 2
        const ry = (box.maxY - box.minY) / 2

        return Array.from({ length: ELLIPSE_STEPS + 1 }, (_, i) => {
            const angle = (i / ELLIPSE_STEPS) * Math.PI * 2
            return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) }
        })
    }

    return [
        { x: box.minX, y: box.minY },
        { x: box.maxX, y: box.minY },
        { x: box.maxX, y: box.maxY },
        { x: box.minX, y: box.maxY },
        { x: box.minX, y: box.minY },
    ]
}

const isElementHit = (el, worldX, worldY, radius) => {
    const { x, y } = toLocal(el, worldX, worldY)
    const reach = radius + (el.strokeWidth ?? 0) / 2

    if (el.type === "pencil") return distToPath(x, y, el.points) <= reach

    if (el.type === "line") return distToSegment(x, y, el.x1, el.y1, el.x2, el.y2) <= reach

    const box = getBoundingBox(el)

    if (el.type === "text" || el.type === "sticky") {
        const dx = Math.max(box.minX - x, 0, x - box.maxX)
        const dy = Math.max(box.minY - y, 0, y - box.maxY)
        return Math.hypot(dx, dy) <= radius
    }

    const filled = el.fillStyle && el.fillStyle !== "none"
    const inside = x >= box.minX && x <= box.maxX && y >= box.minY && y <= box.maxY

    if (filled && inside) return true

    return distToPath(x, y, getOutline(el)) <= reach
}

const findElementsInCircle = (elements, x, y, radius) =>
    elements.filter((el) => isElementHit(el, x, y, radius)).map((el) => el.id)

export { getBoundingBox, getCenter, rotatePoint, toLocal, getRotatedBounds, isPointInBox, findElementAtPoint, boxIntersect, distToSegment, isElementHit, findElementsInCircle }