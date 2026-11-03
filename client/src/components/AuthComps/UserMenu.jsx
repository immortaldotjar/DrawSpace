import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

const UserMenu = ({ user }) => {
    const [open, setOpen] = useState(false)
    const ref = useRef(null)

    useEffect(() => {
        const handleOutside = (e) => {
            if (!ref.current?.contains(e.target)) setOpen(false)
        }

        window.addEventListener("mousedown", handleOutside)
        return () => window.removeEventListener("mousedown", handleOutside)
    }, [])

    return (
        <div ref={ref} className="fixed top-1.5 right-xs z-20">
            <button
                onClick={() => setOpen((prev) => !prev)}
                className="work-btn rounded-full text-white font-medium shadow-panel hover:bg-white/10"
            >
                {user.name?.[0]?.toUpperCase()}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full right-0 mt-xs w-56 surface panel shadow-panel flex flex-col gap-xs"
                    >
                        <p className="text-sm text-neutral-100 truncate px-xs">{user.name}</p>
                        <p className="text-xs text-muted truncate px-xs">{user.email}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default UserMenu