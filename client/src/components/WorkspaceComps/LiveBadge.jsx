const LiveBadge = ({ status, locked }) => {
    return (
        <>
            <div className="fixed top-xs left-1/2 -translate-x-1/2 row-sm surface panel borderPanel z-10 px-sm text-xs text-white">
                <span className={`size-2 rounded-full ${status === "connected" ? "bg-green-400" : "bg-yellow-400"}`} />
                {status === "connected" ? "Live" : "Reconnecting"}
            </div>

            {locked && (
                <div className="fixed inset-0 z-10 grid place-items-center bg-dark/60 text-sm text-white">
                    Connecting to the shared board...
                </div>
            )}
        </>
    )
}

export default LiveBadge
