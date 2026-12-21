import { useState } from "react"
import { Search, Trash2 as Trash, ChevronDown as Chevron, ChevronLeft as Prev, ChevronRight as Next, Check, X } from "@sketchyicons/react"
import { useAdminUsers } from "../../hooks/useAdmin"

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" }) : "-"

const UserManagement = ({ onExpired }) => {
    const { users, total, page, pages, setPage, search, setSearch, loading, error, removeUser, fetchBoards } = useAdminUsers(onExpired)

    const [openId, setOpenId] = useState(null)
    const [confirmId, setConfirmId] = useState(null)
    const [boards, setBoards] = useState({})

    const toggleBoards = async (id) => {
        if (openId === id) {
            setOpenId(null)
            return
        }

        setOpenId(id)
        setBoards((prev) => ({ ...prev, [id]: undefined }))

        const list = await fetchBoards(id)
        setBoards((prev) => ({ ...prev, [id]: list }))
    }

    const confirmDelete = async (id) => {
        setConfirmId(null)
        await removeUser(id)
    }

    return (
        <section className="flex flex-col gap-md rounded-[5px] border border-white/10 bg-[#292932] p-md">
            <div className="row-sm justify-between flex-wrap">
                <div>
                    <h2 className="text-sm text-cream">Users</h2>
                    <p className="text-xs text-cream/70">{total} {total === 1 ? "user" : "users"}</p>
                </div>

                <label className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/70" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name or email"
                        className="input w-full sm:w-72 pl-9 bg-dark border-white/20 text-cream placeholder:text-cream/50 focus:border-cream"
                    />
                </label>
            </div>

            {error &&             <p className="text-sm text-note-pink">{error}</p>}

            <div className="overflow-x-auto scroll">
                <table className="w-full min-w-160 text-sm">
                    <thead>
                        <tr className="text-left text-xs text-cream/70">
                            <th className="py-xs pr-md font-normal">User</th>
                            <th className="py-xs pr-md font-normal">Boards</th>
                            <th className="py-xs pr-md font-normal">Last active</th>
                            <th className="py-xs pr-md font-normal">Joined</th>
                            <th className="py-xs font-normal" />
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((user) => (
                            <FragmentRow
                                key={user._id}
                                user={user}
                                open={openId === user._id}
                                boards={boards[user._id]}
                                confirming={confirmId === user._id}
                                onToggle={() => toggleBoards(user._id)}
                                onAsk={() => setConfirmId(user._id)}
                                onCancel={() => setConfirmId(null)}
                                onConfirm={() => confirmDelete(user._id)}
                            />
                        ))}
                    </tbody>
                </table>

                {!loading && users.length === 0 && (
                    <p className="py-lg text-center text-sm text-cream/70">No users found</p>
                )}

                {loading && users.length === 0 && (
                    <p className="py-lg text-center text-sm text-cream/70">Loading...</p>
                )}
            </div>

            <div className="row-sm justify-end text-xs text-cream/70">
                <span>Page {page} of {pages}</span>

                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="p-xs text-cream disabled:opacity-30 disabled:pointer-events-none hover:bg-white/10 rounded-[5px] transition">
                    <Prev />
                </button>
                <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="p-xs text-cream disabled:opacity-30 disabled:pointer-events-none hover:bg-white/10 rounded-[5px] transition">
                    <Next />
                </button>
            </div>
        </section>
    )
}

const FragmentRow = ({ user, open, boards, confirming, onToggle, onAsk, onCancel, onConfirm }) => {
    return (
        <>
            <tr className="border-t border-white/10">
                <td className="py-sm pr-md">
                    <div className="row-sm">
                        <span
                            className="grid size-8 shrink-0 place-items-center rounded-[5px] bg-note-yellow font-hand uppercase text-dark"
                        >
                            {user.name[0]}
                        </span>

                        <div className="min-w-0">
                            <p className="truncate text-cream">{user.name}</p>
                            <p className="truncate text-xs text-cream/70">{user.email}</p>
                        </div>
                    </div>
                </td>

                <td className="py-sm pr-md text-cream">{user.boards}</td>
                <td className="py-sm pr-md text-cream/80">{formatDate(user.lastActive)}</td>
                <td className="py-sm pr-md text-cream/80">{formatDate(user.createdAt)}</td>

                <td className="py-sm">
                    {confirming ? (
                        <div className="row-sm justify-end">
                            <span className="text-xs text-cream/70">Delete user and boards?</span>
                            <button onClick={onConfirm} aria-label="Confirm deletion" className="text-note-blue hover:text-cream"><Check /></button>
                            <button onClick={onCancel} aria-label="Cancel deletion" className="text-note-pink hover:text-cream"><X /></button>
                        </div>
                    ) : (
                        <div className="row-sm justify-end">
                            <button onClick={onToggle} title="View boards" className={`p-xs text-cream/70 hover:text-note-yellow transition ${open ? "rotate-180" : ""}`}>
                                <Chevron />
                            </button>
                            <button onClick={onAsk} title="Delete user" className="p-xs text-cream/70 hover:text-note-pink transition">
                                <Trash />
                            </button>
                        </div>
                    )}
                </td>
            </tr>

            {open && (
                <tr>
                    <td colSpan={5} className="pb-sm">
                        <div className="rounded-[5px] bg-dark p-sm flex flex-col gap-xs">
                            {boards === undefined && <p className="text-xs text-cream/70">Loading boards...</p>}
                            {boards === false && <p className="text-xs text-note-pink">Couldn't load boards.</p>}
                            {boards?.length === 0 && <p className="text-xs text-cream/70">No boards yet</p>}

                            {boards?.map((board) => (
                                <div key={board._id} className="row-sm justify-between text-xs">
                                    <span className="truncate text-cream">
                                        {board.name}
                                        {board.live && <span className="ml-xs text-note-blue">Live</span>}
                                    </span>
                                    <span className="shrink-0 text-cream/70">{board.shapes} shapes - {formatDate(board.updatedAt)}</span>
                                </div>
                            ))}
                        </div>
                    </td>
                </tr>
            )}
        </>
    )
}

export default UserManagement