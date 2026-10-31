import { motion, AnimatePresence } from "motion/react"
import { PiPlus } from "react-icons/pi"

const Panel = ({ open, workspaces, activeId, userName, onSelect, onCreate, onSignout }) => {
    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.15 }}
                    className="fixed top-15 left-xs surface panel shadow-panel z-20 w-48 flex flex-col gap-xs p-xs scroll"
                >
                    <div className="row-sm justify-between px-xs">
                        <p className="text-xs text-muted">Workspaces</p>
                        <button onClick={onCreate} className="btn-icon btn-icon-idle">
                            <PiPlus />
                        </button>
                    </div>

                    <div className="flex flex-col gap-xs max-h-64 overflow-y-auto scroll">
                        {workspaces.length === 0 && (
                            <p className="text-xs text-muted px-xs py-sm">No boards yet</p>
                        )}

                        {workspaces.map((ws) => (
                            <button
                                key={ws.id}
                                onClick={() => onSelect(ws.id)}
                                className={`text-left text-sm px-sm py-xs rounded-[8px] transition ${ws.id === activeId ? "bg-white/10 text-white" : "text-neutral-100 hover:bg-white/10"}`}
                            >
                                {ws.name}
                            </button>
                        ))}
                    </div>
                    <div className="divider-x" />

                    <div className="row-sm justify-between px-xs">
                        <p className="text-xs text-muted truncate">{userName}</p>
                        <button onClick={onSignout} className="text-xs text-neutral-100 hover:underline">
                            Sign out
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

export default Panel