import { useEffect, useRef } from "react"
import { renderSelection, renderMarquee } from "./renderElems"

const SelectionLayer = ({ elements, selectedIds, viewport, selectionBox, showHandles }) => {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current

        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        const ctx = canvas.getContext("2d")

        ctx.translate(viewport.x, viewport.y)
        ctx.scale(viewport.scale, viewport.scale)

        const single = selectedIds.length === 1

        selectedIds.forEach((id) => {
            const selected = elements.find((ele) => ele.id === id)
            if (selected) renderSelection(ctx, selected, viewport.scale, single && showHandles)
        })

        if (selectionBox) {
            renderMarquee(ctx, {
                minX: Math.min(selectionBox.x1, selectionBox.x2),
                minY: Math.min(selectionBox.y1, selectionBox.y2),
                maxX: Math.max(selectionBox.x1, selectionBox.x2),
                maxY: Math.max(selectionBox.y1, selectionBox.y2),
            }, viewport.scale)
        }
    }, [elements, selectedIds, viewport, selectionBox, showHandles])

    return <canvas ref={canvasRef} className="selection-layer" />
}

export default SelectionLayer
