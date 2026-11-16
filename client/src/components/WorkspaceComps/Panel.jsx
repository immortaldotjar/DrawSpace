import { motion, AnimatePresence } from "motion/react"
import { PiPlus } from "react-icons/pi"

import BoardItem from "./BoardItem"

const Panel = ({ open, workspaces, activeId, userName, onSelect, onCreate, onRename, onDelete, onShare, onStop, onSignout }) => {

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.15 }}
                    className="fixed top-(--rail-top) left-xs surface panel borderPanel z-20 w-74 flex flex-col gap-xs p-sm scroll max-h-[calc(100dvh-var(--rail-top)-0.5rem)]"
                >
                    <div className="row-sm justify-between px-xs">
                        <p className="text-xs text-blue-200">Your Workspace</p>

                        <button onClick={onCreate} className="btn-icon btn-icon-idle">
                            <PiPlus />
                        </button>

                    </div>

                    <div className="flex flex-col gap-xs flex-1 min-h-0 overflow-y-auto scroll">

                        {workspaces.length === 0 && (
                            <p className="text-xs text-muted px-xs py-sm">No boards yet</p>
                        )}

                        {workspaces.map((ws) => (
                            <BoardItem
                                key={ws.id}
                                board={ws}
                                active={ws.id === activeId}
                                onSelect={onSelect}
                                onRename={onRename}
                                onDelete={onDelete}
                                onShare={onShare}
                                onStop={onStop}
                            />
                        ))}
                    </div>

                    <div className="divider-x" />

                    <div className="row-sm justify-between px-xs mb-2">

                        <p className="text-xs text-white truncate">{userName}</p>

                        <button onClick={onSignout} className="text-xs text-neutral-100 hover:text-blue-200">
                            Sign out
                        </button>

                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default Panel