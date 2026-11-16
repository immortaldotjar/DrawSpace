import { useState } from "react"
import { FaCheck as Yes, FaUserXmark as Kick } from "react-icons/fa6"
import { MdCancel as No } from "react-icons/md"

const Collaborators = ({ people, status, locked, selfId, isOwner, onKick }) => {
    const [confirmId, setConfirmId] = useState(null)

    const handleKick = (id) => {
        setConfirmId(null)
        onKick(id)
    }

    return (
        <>
            <div className="fixed top-xs left-1/2 -translate-x-1/2 row-sm surface panel borderPanel z-10 px-sm text-xs text-white max-w-[90vw] overflow-x-auto scroll">
                {status !== "connected" ? (
                    <span className="text-muted">Reconnecting...</span>
                ) : (
                    people.users.map((person) => (
                        <div key={person.id} className="row-sm shrink-0">
                            <span className="grid size-6 place-items-center rounded-full bg-white/10 uppercase">
                                {person.name[0]}
                            </span>

                            <span className="max-w-24 truncate">{person.id === selfId ? "You" : person.name}</span>

                            {person.id === people.owner && <span className="text-blue-200">Host</span>}

                            {isOwner && person.id !== selfId && (
                                confirmId === person.id ? (
                                    <>
                                        <button onClick={() => handleKick(person.id)} className="text-green-400/50 cursor-pointer hover:text-green-400"><Yes /></button>
                                        <button onClick={() => setConfirmId(null)} className="text-red-400/50 cursor-pointer hover:text-red-400"><No /></button>
                                    </>
                                ) : (
                                    <button onClick={() => setConfirmId(person.id)} title="Remove from board" className="text-white/50 hover:text-white transition">
                                        <Kick />
                                    </button>
                                )
                            )}
                        </div>
                    ))
                )}
            </div>

            {locked && (
                <div className="fixed inset-0 z-10 grid place-items-center bg-dark/60 text-sm text-white">
                    Connecting to the shared board...
                </div>
            )}
        </>
    )
}

export default Collaborators