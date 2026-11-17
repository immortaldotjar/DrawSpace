import { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

// import { FiUser as User } from "react-icons/fi";


import { User } from "@sketchyicons/react";

const UserMenu = ({ user, onSignout, className = "fixed top-1.5 right-xs z-20" ,bg }) => {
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
        <div ref={ref} className={className}>
            <button
                onClick={() => setOpen((open) => !open)}
                className={`h-full  text-white font-extrabold borderPanel hover:bg-white/10 ${bg} flex justify-center items-center gap-4 px-3 py-1 font-hand `}
            >

                <User className="ringBtn ring-white/10 rounded-xs " />

                {user.name?.split(" ")[0]?.charAt(0).toUpperCase() + user.name?.split(" ")[0]?.slice(1).toLowerCase()}
            </button>

            <AnimatePresence>
                {open && (


                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}

                        className="absolute top-full right-0 mt-xs w-56 surface panel borderPanel flex flex-col gap-xs text-end"
                    >

                        <p className="text-sm text-neutral-100 truncate px-xs">{user.name?.toUpperCase()[0] + user.name?.slice(1)?.toLowerCase()}</p>
                        <p className="text-xs text-muted truncate px-xs">{user.email}</p>

                        {onSignout && (
                            <button onClick={onSignout} className="text-xs text-neutral-100 hover:text-blue-200 text-end px-xs">
                                Sign out
                            </button>
                        )}

                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default UserMenu