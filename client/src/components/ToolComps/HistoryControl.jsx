import { useEffect } from "react"
// import { LuUndo2 as Undo, LuRedo2 as Redo } from "react-icons/lu"
import ToolButton from "./ToolButton"
import { isTyping } from "./keys"

import { Undo2 as Undo,Redo2 as Redo } from "@sketchyicons/react";

const HistoryControl = ({ undo, redo, canUndo, canRedo }) => {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isTyping(e) || !(e.ctrlKey || e.metaKey) || e.altKey) return

            const key = e.key.toLowerCase()

            if (key === "z" && !e.shiftKey) {
                e.preventDefault()
                undo()
            } else if ((key === "z" && e.shiftKey) || key === "y") {
                e.preventDefault()
                redo()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [undo, redo])

    return (
        <div className="surface panel row-sm borderPanel">
            <ToolButton label={<Undo />} title="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo} />
            <ToolButton label={<Redo />} title="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo} />
        </div>
    )
}

export default HistoryControl