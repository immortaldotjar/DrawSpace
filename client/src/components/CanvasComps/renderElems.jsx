import { DEFAULT_STYLE } from "./styleOptions"
import { getBoundingBox, getCenter } from "./geometry"
import { getHandlePoints } from "./transform"

const getDash = (strokeStyle, width, dot) => {
    if (strokeStyle === "dashed") return [width * 4, width * 3]
    if (strokeStyle === "dotted") return [dot, width * 2.5]
    return []
}

const renderPencil = (ctx, ele) => {
    const pts = ele.points

    if (pts.length < 2) return

    const width = ele.strokeWidth ?? DEFAULT_STYLE.strokeWidth

    ctx.save()
    ctx.strokeStyle = ele.color
    ctx.lineWidth = width
    ctx.lineJoin = "round"
    ctx.lineCap = "round"
    ctx.setLineDash(getDash(ele.strokeStyle, width, 0.1))

    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)

    for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2
        const midY = (pts[i].y + pts[i + 1].y) / 2

        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY)
    }

    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y)
    ctx.stroke()
    ctx.restore()
}

const drawElement = (rc, ctx, ele) => {
    if (ele.type === "pencil") {
        renderPencil(ctx, ele)
        return
    }

    const width = ele.strokeWidth ?? DEFAULT_STYLE.strokeWidth
    const dash = getDash(ele.strokeStyle, width, width)

    const config = {
        seed: ele.id,
        stroke: ele.color,
        strokeWidth: width,
        roughness: ele.roughness ?? DEFAULT_STYLE.roughness,
        bowing: 2,
    }

    if (dash.length) config.strokeLineDash = dash

    if (ele.type !== "line" && ele.fillStyle && ele.fillStyle !== "none") {
        config.fill = ele.fillColor ?? DEFAULT_STYLE.fillColor
        config.fillStyle = ele.fillStyle
    }

    if (ele.type === "line") {
        rc.line(ele.x1, ele.y1, ele.x2, ele.y2, config)
    } else if (ele.type === "rectangle") {
        rc.rectangle(ele.x1, ele.y1, ele.x2 - ele.x1, ele.y2 - ele.y1, config)
    } else if (ele.type === "ellipse") {
        rc.ellipse((ele.x1 + ele.x2) / 2, (ele.y1 + ele.y2) / 2, ele.x2 - ele.x1, ele.y2 - ele.y1, config)
    }
}

const withRotation = (ctx, ele, draw) => {
    const center = getCenter(getBoundingBox(ele))

    ctx.save()
    ctx.translate(center.x, center.y)
    ctx.rotate(ele.angle ?? 0)
    ctx.translate(-center.x, -center.y)
    draw()
    ctx.restore()
}

const renderElem = (rc, elements) => {
    const ctx = rc.canvas.getContext("2d")

    elements.forEach((ele) => {
        if (ele.type === "text" || ele.type === "sticky") return

        withRotation(ctx, ele, () => drawElement(rc, ctx, ele))
    })
}

const renderHandles = (ctx, box, scale) => {
    const points = getHandlePoints(box, scale)
    const top = points.find((point) => point.name === "n")
    const rotate = points.find((point) => point.name === "rotate")
    const size = 8 / scale

    ctx.setLineDash([])
    ctx.lineWidth = 1.5 / scale
    ctx.strokeStyle = "white"
    ctx.fillStyle = "#111"

    ctx.beginPath()
    ctx.moveTo(top.x, top.y)
    ctx.lineTo(rotate.x, rotate.y)
    ctx.stroke()

    points.forEach((point) => {
        ctx.beginPath()

        if (point.name === "rotate") ctx.arc(point.x, point.y, size / 1.4, 0, Math.PI * 2)
        else ctx.rect(point.x - size / 2, point.y - size / 2, size, size)

        ctx.fill()
        ctx.stroke()
    })
}

const renderSelection = (ctx, ele, scale, handles) => {
    const box = getBoundingBox(ele)

    withRotation(ctx, ele, () => {
        ctx.strokeStyle = "white"
        ctx.setLineDash([6 / scale, 4 / scale])
        ctx.lineWidth = 1 / scale

        const pad = 6 / scale
        ctx.strokeRect(box.minX - pad, box.minY - pad, box.maxX - box.minX + pad * 2, box.maxY - box.minY + pad * 2)

        if (handles) renderHandles(ctx, box, scale)
    })
}

const renderMarquee = (ctx, box, scale) => {
    ctx.save()

    ctx.fillStyle = "rgba(255, 255, 255, 0.02)"
    ctx.strokeStyle = "white"

    ctx.lineWidth = 1 / scale

    const rad = 6 / scale
    // ctx.fillRect(box.minX, box.minY, box.maxX - box.minX, box.maxY - box.minY)
    // ctx.strokeRect(box.minX, box.minY, box.maxX - box.minX, box.maxY - box.minY)

    ctx.beginPath()
    ctx.roundRect(box.minX, box.minY, box.maxX - box.minX, box.maxY - box.minY,rad)
    ctx.fill()
    ctx.stroke()

    ctx.restore()
}

export { renderElem, renderSelection, renderMarquee }