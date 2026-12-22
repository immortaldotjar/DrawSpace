import { useEffect, useRef, useState } from "react"
import rough from "roughjs"
import { useDraw } from "../../context/DrawContext"
import { useViewport } from "../../context/ViewportContext"
import { renderElem } from "./renderElems"
import { screenToWorld } from "./viewport"
import { findElementAtPoint } from "./geometry"
import { hitHandle, getHandleCursor } from "./transform"
import { useCanvasDrawing } from "../../hooks/useCanvasDrawing"
import { createTextElement , createId } from "./elements"
import { pickStyle } from "./styleOptions"
import TextEditor from "./TextEditor"
import TextLayer from "./TextLayer"
import StickyLayer from "./StickyLayer"
import ShapeTextLayer from "./ShapeTextLayer"
import { SHAPE_TEXT_TYPES } from "./text"
import SelectionLayer from "./SelectionLayer"



import EraserCursor from "./EraserCursor"
import { isTyping } from "../ToolComps/keys"


import StylePanel from "../ToolComps/StylePanel"

const Canvas = ({ elements, setElements, onGesture }) => {
    const canvasRef = useRef(null)
    const lastPointRef = useRef({ x: 0, y: 0 })

    const { tool, style, selectedIds, setSelectedIds, applyRef } = useDraw()
    const { viewport, setViewport } = useViewport()

    const [stickyEditing, setStickyEditing] = useState(null)
    const [shapeEditing, setShapeEditing] = useState(null)
    const [hoverHandle, setHoverHandle] = useState(null)

    const { startDrawing, continueDrawing, stopDrawing, selectionBox, activeHandle } = useCanvasDrawing(elements, setElements, onGesture, setStickyEditing)

    const [spacePressed, setSpacePressed] = useState(false)
    const [isPanning, setIsPanning] = useState(false)

    const [editing, setEditing] = useState(null)

    const busy = editing || stickyEditing || shapeEditing

    const startEdit = (target) => {
        if (target.type === "sticky") {
            setSelectedIds([target.id])
            setStickyEditing(target.id)
            return true
        }

        if (SHAPE_TEXT_TYPES.includes(target.type)) {
            setSelectedIds([target.id])
            setShapeEditing(target.id)
            return true
        }

        if (target.type === "text") {
            setSelectedIds([])
            setEditing({
                id: target.id,
                x: target.x,
                y: target.y,
                text: target.text,
                fontSize: target.fontSize,
                font: target.font,
                color: target.color,
                angle: target.angle ?? 0,
            })
            return true
        }

        return false
    }

    useEffect(() => {
        applyRef.current = (patch) => {
            if (editing) setEditing((prev) => ({ ...prev, ...pickStyle("text", patch) }))

            if (selectedIds.length) {
                setElements((prev) =>
                    prev.map((ele) =>
                        selectedIds.includes(ele.id) ? { ...ele, ...pickStyle(ele.type, patch) } : ele
                    )
                )
            }
        }

        return () => {
            applyRef.current = null
        }
    }, [editing, selectedIds, setElements, applyRef])

    useEffect(() => {
        const canvas = canvasRef.current

        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        const ctx = canvas.getContext("2d")

        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.translate(viewport.x, viewport.y)
        ctx.scale(viewport.scale, viewport.scale)

        const rc = rough.canvas(canvas)

        renderElem(rc, elements)

        ctx.restore()
    }, [elements, viewport])

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isTyping(e)) return
            if (e.code === "Space") setSpacePressed(true)
            if (e.key === "Enter" && selectedIds.length === 1) {
                const target = elements.find((ele) => ele.id === selectedIds[0])
                if (target && startEdit(target)) e.preventDefault()
            }
            if ((e.key === "Delete" || e.key === "Backspace") && selectedIds.length) {
                setElements((prev) => prev.filter((ele) => !selectedIds.includes(ele.id)))
                setSelectedIds([])
            }
        }

        const handleKeyUp = (e) => {
            if (e.code === "Space") setSpacePressed(false)
        }

        window.addEventListener("keydown", handleKeyDown)
        window.addEventListener("keyup", handleKeyUp)

        return () => {
            window.removeEventListener("keydown", handleKeyDown)
            window.removeEventListener("keyup", handleKeyUp)
        }
    })

    useEffect(() => {
        const canvas = canvasRef.current

        const handleWheel = (e) => {
            e.preventDefault()

            if (e.ctrlKey || e.metaKey) {
                const factor = 1 - e.deltaY * 0.001
                setViewport((prev) => {
                    const newScale = Math.min(4, Math.max(0.2, prev.scale * factor))

                    const worldX = (e.offsetX - prev.x) / prev.scale
                    const worldY = (e.offsetY - prev.y) / prev.scale

                    return { scale: newScale, x: e.offsetX - worldX * newScale, y: e.offsetY - worldY * newScale }
                })
            } else {
                setViewport((prev) => ({ ...prev, x: prev.x - e.deltaX, y: prev.y - e.deltaY }))
            }
        }

        canvas.addEventListener("wheel", handleWheel, { passive: false })
        return () => canvas.removeEventListener("wheel", handleWheel)
    }, [setViewport])

    useEffect(() => {
        const handleWindowMouseMove = (e) => {
            const canvas = canvasRef.current
            const rect = canvas.getBoundingClientRect()
            const offsetX = e.clientX - rect.left
            const offsetY = e.clientY - rect.top

            if (isPanning) {
                const dx = e.clientX - lastPointRef.current.x
                const dy = e.clientY - lastPointRef.current.y
                lastPointRef.current = { x: e.clientX, y: e.clientY }
                setViewport((prev) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }))
                return
            }

            const world = screenToWorld(offsetX, offsetY, viewport)
            continueDrawing(world.x, world.y, e.shiftKey)

            const selected = tool === "selection" && selectedIds.length === 1 ? elements.find((ele) => ele.id === selectedIds[0]) : null
            const handle = selected ? hitHandle(selected, world.x, world.y, viewport.scale) : null
            setHoverHandle((prev) => (prev === handle ? prev : handle))
        }

        const handleWindowMouseUp = () => {
            setIsPanning(false)
            stopDrawing()
        }

        window.addEventListener("mousemove", handleWindowMouseMove)
        window.addEventListener("mouseup", handleWindowMouseUp)

        return () => {
            window.removeEventListener("mousemove", handleWindowMouseMove)
            window.removeEventListener("mouseup", handleWindowMouseUp)
        }
    }, [isPanning, viewport, continueDrawing, stopDrawing, setViewport, tool, selectedIds, elements])

    const handleMouseDown = (e) => {
        if (busy) return

        if (spacePressed) {
            setIsPanning(true)
            lastPointRef.current = { x: e.clientX, y: e.clientY }
            return
        }
        const world = screenToWorld(e.nativeEvent.offsetX, e.nativeEvent.offsetY, viewport)
        startDrawing(world.x, world.y)
    }

    const handleDbClick = (e) => {
        if (spacePressed || busy) return

        const world = screenToWorld(e.nativeEvent.offsetX, e.nativeEvent.offsetY, viewport)
        const target = findElementAtPoint(elements, world.x, world.y)

        if (target && startEdit(target)) return

        setSelectedIds([])

        setEditing({
            id: null,
            x: world.x,
            y: world.y,
            text: "",
            fontSize: style.fontSize,
            font: style.font,
            color: style.color,
        })
    }

    const handleStickyCommit = (id, text) => {
        setElements((prev) => prev.map((ele) => (ele.id === id ? { ...ele, text } : ele)))
        setStickyEditing(null)
    }

    const handleShapeCommit = (id, text) => {
        setElements((prev) => prev.map((ele) => (ele.id === id ? { ...ele, text } : ele)))
        setShapeEditing(null)
    }

    const handleTextCommit = (val) => {
        const isEmpty = val.trim() === ""
        const textStyle = { fontSize: editing.fontSize, font: editing.font, color: editing.color }

        if (editing.id && isEmpty) {
            setElements((prev) => prev.filter((ele) => ele.id !== editing.id))
        } else if (editing.id) {
            setElements((prev) =>
                prev.map((ele) => (ele.id === editing.id ? { ...ele, text: val, ...textStyle } : ele))
            )
        } else if (!isEmpty) {
            setElements((prev) => [...prev, createTextElement(createId(), editing.x, editing.y, val, textStyle)])
        }

        setEditing(null)
    }

    const handle = activeHandle ?? hoverHandle
    const handleElement = handle ? elements.find((ele) => ele.id === selectedIds[0]) : null
    const handleCursor = handleElement ? getHandleCursor(handle, handleElement.angle) : undefined

    const cursorClass = spacePressed
        ? isPanning
            ? "cursor-grabbing"
            : "cursor-grab"
        : tool === "eraser"
            ? "cursor-none"
            : ""

    return (
        <>
            <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onDoubleClick={handleDbClick}
                className={`canvas-full ${cursorClass}`}
                style={{ cursor: handleCursor }}
            />
            <TextLayer elements={elements} viewport={viewport} editingId={editing?.id} />
            <StickyLayer elements={elements} viewport={viewport} editingId={stickyEditing} onCommit={handleStickyCommit} />
            <ShapeTextLayer elements={elements} viewport={viewport} editingId={shapeEditing} onCommit={handleShapeCommit} />
            <SelectionLayer
                elements={elements}
                selectedIds={selectedIds}
                viewport={viewport}
                selectionBox={selectionBox}
                showHandles={tool === "selection" && !busy}
            />
            {editing && (
                <TextEditor
                    key={editing.id ?? "new"}
                    left={editing.x * viewport.scale + viewport.x}
                    top={editing.y * viewport.scale + viewport.y}
                    initialText={editing.text}
                    fontSize={editing.fontSize}
                    font={editing.font}
                    color={editing.color}
                    scale={viewport.scale}
                    angle={editing.angle}
                    onCommit={handleTextCommit}
                />
            )}
            <StylePanel elements={elements} editing={editing} />

            <EraserCursor />
        </>
    )
}

export default Canvas