import { useState } from "react"
import { PiPencilSimple, PiTrash } from "react-icons/pi"

const BoardItem = ({ board, active, onSelect, onRename, onDelete }) => {
    const [mode, setMode] = useState("view")
    const [draft, setDraft] = useState(board.name)

    const startEdit = () => {
        setDraft(board.name)
        setMode("edit")
    }

    const saveEdit = () => {
        onRename(board.id, draft)
        setMode("view")
    }

    const confirmDelete = async () => {
        await onDelete(board.id)
        setMode("view")
    }

    if (mode === "edit") {
        return (
            <input
                autoFocus
                value={draft}
                maxLength={50}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={saveEdit}
                onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                className="input text-sm"
            />
        )
    }

    if (mode === "confirm") {
        return (
            <div className="row-sm justify-between px-sm py-xs text-sm">
                <span className="text-muted">Delete?</span>
                <div className="row-sm">
                    <button onClick={confirmDelete} className="text-red-400 hover:underline">Yes</button>
                    <button onClick={() => setMode("view")} className="text-neutral-100 hover:underline">No</button>
                </div>
            </div>
        )
    }

    return (
        <div className={`row-sm justify-between rounded-[8px] transition ${active ? "bg-white/10" : "hover:bg-white/10"}`}>
            <button onClick={() => onSelect(board.id)} className="flex-1 min-w-0 text-left text-sm text-neutral-100 px-sm py-xs truncate">
                {board.name}
            </button>
            <div className="row-sm pr-xs">
                <button onClick={startEdit} className="p-xs text-white/50 hover:text-white transition">
                    <PiPencilSimple />
                </button>
                <button onClick={() => setMode("confirm")} className="p-xs text-white/50 hover:text-white transition">
                    <PiTrash />
                </button>
            </div>
        </div>
    )
}

export default BoardItem