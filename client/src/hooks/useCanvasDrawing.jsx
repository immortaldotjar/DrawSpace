import { useRef, useState } from "react"
import { createId, createElement, moveElement, isElementEmpty } from "../components/CanvasComps/elements"
import { boxIntersect, findElementAtPoint, findElementsInCircle, getBoundingBox, getRotatedBounds } from "../components/CanvasComps/geometry"
import { hitHandle, resizeElement, rotateElement } from "../components/CanvasComps/transform"
import { useDraw } from "../context/DrawContext"
import { useViewport } from "../context/ViewportContext"

const useCanvasDrawing = (elements, setElements, onGesture, onStickyCreated) => {
    const { tool, setTool, style, selectedIds, setSelectedIds } = useDraw()
    const { viewport } = useViewport()

    const [drawing, setDrawing] = useState(false)
    const [selectionBox, setSelectionBox] = useState(null)
    const [activeHandle, setActiveHandle] = useState(null)

    const currentIdRef = useRef(null)
    const dragOffsetRef = useRef({})
    const marqueeRef = useRef({ x: 0, y: 0 })
    const lastEraseRef = useRef(null)
    const transformRef = useRef(null)

    const eraseAlong = (from, to) => {
        const radius = style.eraserSize / viewport.scale
        const distance = Math.hypot(to.x - from.x, to.y - from.y)
        const steps = Math.max(1, Math.ceil(distance / (radius / 2)))

        const hit = new Set()

        for (let i = 1; i <= steps; i++) {
            const x = from.x + ((to.x - from.x) * i) / steps
            const y = from.y + ((to.y - from.y) * i) / steps
            findElementsInCircle(elements, x, y, radius).forEach((id) => hit.add(id))
        }

        if (hit.size) setElements((prev) => prev.filter((ele) => !hit.has(ele.id)))
    }

    const startDrawing = (offsetX, offsetY) => {
        setDrawing(true)
        onGesture?.(true)

        if (tool === "eraser") {
            const point = { x: offsetX, y: offsetY }
            lastEraseRef.current = point
            eraseAlong(point, point)
            return
        }

        if (tool === "selection") {
            const selected = selectedIds.length === 1 ? elements.find((ele) => ele.id === selectedIds[0]) : null
            const handle = selected ? hitHandle(selected, offsetX, offsetY, viewport.scale) : null

            if (handle) {
                transformRef.current = { handle, start: selected }
                setActiveHandle(handle)
                return
            }

            const target = findElementAtPoint(elements, offsetX, offsetY)
            if (target) {
                const ids = selectedIds.includes(target.id) ? selectedIds : [target.id]

                setSelectedIds(ids)

                const offsets = {}

                ids.forEach((id) => {
                    const ele = elements.find((e) => e.id === id)
                    if (!ele) return

                    const box = getBoundingBox(ele)
                    offsets[id] = { x: offsetX - box.minX, y: offsetY - box.minY }
                })

                dragOffsetRef.current = offsets
            } else {
                setSelectedIds([])

                marqueeRef.current = { x: offsetX, y: offsetY }
                setSelectionBox({ x1: offsetX, y1: offsetY, x2: offsetX, y2: offsetY })
            }
            return
        }

        setSelectedIds([])

        const id = createId()
        currentIdRef.current = id
        const element = createElement(id, tool, offsetX, offsetY, offsetX, offsetY, style)
        setElements([...elements, element])
    }

    const continueDrawing = (offsetX, offsetY, shiftKey) => {
        if (!drawing) return

        if (tool === "eraser") {
            const point = { x: offsetX, y: offsetY }
            eraseAlong(lastEraseRef.current ?? point, point)
            lastEraseRef.current = point
            return
        }

        if (tool === "selection") {
            if (transformRef.current) {
                const { handle, start } = transformRef.current
                const next = handle === "rotate"
                    ? rotateElement(start, offsetX, offsetY, shiftKey)
                    : resizeElement(start, handle, offsetX, offsetY)

                setElements((prev) => prev.map((ele) => (ele.id === start.id ? next : ele)))
                return
            }

            if (selectionBox) {
                setSelectionBox({ x1: marqueeRef.current.x, y1: marqueeRef.current.y, x2: offsetX, y2: offsetY })
                return
            }

            const offsets = dragOffsetRef.current
            if (!Object.keys(offsets).length) return

            setElements((prev) =>
                prev.map((ele) =>
                    offsets[ele.id] ? moveElement(ele, offsetX - offsets[ele.id].x, offsetY - offsets[ele.id].y) : ele
                )
            )
            return
        }

        if (tool === "sticky") return

        setElements((prev) =>
            prev.map((ele) => {
                if (ele.id !== currentIdRef.current) return ele
                if (tool === "pencil") return { ...ele, points: [...ele.points, { x: offsetX, y: offsetY }] }
                return { ...ele, x2: offsetX, y2: offsetY }
            })
        )
    }

    const stopDrawing = () => {
        setDrawing(false)
        lastEraseRef.current = null
        onGesture?.(false)

        const drawnId = currentIdRef.current
        const drawn = elements.find((ele) => ele.id === drawnId)

        if (drawn && !isElementEmpty(drawn)) setSelectedIds([drawnId])


        currentIdRef.current = null
        dragOffsetRef.current = {}
        transformRef.current = null
        setActiveHandle(null)

        if (drawn?.type === "sticky") {
            setTool("selection")
            onStickyCreated?.(drawnId)
        }

        if (selectionBox) {
            const box = {
                minX: Math.min(selectionBox.x1, selectionBox.x2),
                minY: Math.min(selectionBox.y1, selectionBox.y2),
                maxX: Math.max(selectionBox.x1, selectionBox.x2),
                maxY: Math.max(selectionBox.y1, selectionBox.y2),
            }

            const ids = elements.filter((ele) => boxIntersect(box, getRotatedBounds(ele))).map((ele) => ele.id)

            setSelectedIds(ids)
            setSelectionBox(null)
        }

        setElements((prev) => {
            const next = prev.filter((ele) => !isElementEmpty(ele))
            return next.length === prev.length ? prev : next
        })
    }

    return { startDrawing, continueDrawing, stopDrawing, selectionBox, activeHandle }
}

export { useCanvasDrawing }