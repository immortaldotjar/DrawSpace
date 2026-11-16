import { useEffect, useState } from "react"
import { useDraw } from "../../context/DrawContext"

const EraserCursor = () => {
    const { tool, style } = useDraw()
    const [point, setPoint] = useState(null)

    useEffect(() => {
        if (tool !== "eraser") return

        const handleMove = (e) => setPoint(e.target.tagName === "CANVAS" ? { x: e.clientX, y: e.clientY } : null)
        const handleLeave = () => setPoint(null)

        window.addEventListener("mousemove", handleMove)
        document.addEventListener("mouseleave", handleLeave)

        return () => {
            window.removeEventListener("mousemove", handleMove)
            document.removeEventListener("mouseleave", handleLeave)
            setPoint(null)
        }
    }, [tool])

    if (tool !== "eraser" || !point) return null

    const size = style.eraserSize * 2

    return (
        <div
            style={{ width: size, height: size, left: point.x - style.eraserSize, top: point.y - style.eraserSize }}
            className="fixed rounded-full border border-white/70 bg-white/10 pointer-events-none z-10"
        />
    )
}

export default EraserCursor