import { useState } from "react"

// import { FaCheck as Yes, FaLinkSlash as Stop, FaShareNodes as Share } from "react-icons/fa6";

// import { MdCancel as No } from "react-icons/md";

// import { FaTrashAlt as Delete } from "react-icons/fa";
// import { MdModeEditOutline as Edit } from "react-icons/md";

import { 
    CircleCheck as Yes,
    CircleX as No,
    Unlink as Stop,
    Share2 as Share,
    SquarePen as Edit,
    Trash2 as Delete
    
 } from "@sketchyicons/react";

const BoardItem = ({ board, active, onSelect, onRename, onDelete, onShare, onStop }) => {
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

    const confirmStop = async () => {
        await onStop(board.id)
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
                className="input w-67 text-sm"
            />
        )
    }

    if (mode === "stop") {
        return (
            <div className="row-sm justify-between px-sm py-xs text-sm">
                <span className="text-muted">End the live session for everyone?</span>
                <div className="row-sm">
                    <button onClick={confirmStop} className="text-green-400/50 cursor-pointer hover:text-green-400 "><Yes /></button>
                    <button onClick={() => setMode("view")} className="text-red-400/50 cursor-pointer hover:text-red-400"><No /></button>
                </div>
            </div>
        )
    }

    if (mode === "confirm") {
        return (
            <div className="row-sm justify-between px-sm py-xs text-sm">
                <span className="text-muted">{board.owner === false ? "Leave this board?" : "Are you sure you want to delete the board?"}</span>
                <div className="row-sm">
                    <button onClick={confirmDelete} className="text-green-400/50 cursor-pointer hover:text-green-400 "><Yes /></button>
                    <button onClick={() => setMode("view")} className="text-red-400/50 cursor-pointer hover:text-red-400"><No /></button>
                </div>
            </div>
        )
    }

    return (
        <div className={`row-sm justify-between rounded-[8px] transition ${active ? "bg-white/10" : "hover:bg-white/10"}`}>
            <button onClick={() => onSelect(board.id)} className="flex-1 min-w-0 text-left text-sm text-neutral-100 px-sm py-xs truncate">
                {board.name}
                {board.live && <span className="ml-xs text-xs text-blue-200">Live</span>}
            </button>
            <div className=" pr-xs">
                {board.owner !== false && (
                    <>
                        <button onClick={() => onShare(board.id)} className="p-xs text-white/50 hover:text-white transition">
                            <Share />
                        </button>
                        {board.live && (
                            <button onClick={() => setMode("stop")} title="End live session" className="p-xs text-white/50 hover:text-white transition">
                                <Stop />
                            </button>
                        )}
                        <button onClick={startEdit} className="p-xs text-white/50 hover:text-white transition">
                            <Edit />
                        </button>
                    </>
                )}
                <button onClick={() => setMode("confirm")} className="p-xs text-white/50 hover:text-white transition">
                    <Delete />
                </button>
            </div>
        </div>
    )
}

export default BoardItem