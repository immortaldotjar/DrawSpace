const StatCard = ({ label, value, icon, accent, className = "" }) => {
    return (
        <div className={`relative min-h-28 overflow-hidden rounded-[5px] border border-white/10 bg-[#292932] p-md ${className}`}>
            <span
                style={{ color: "var(--color-dark)", backgroundColor: accent }}
                className="grid size-9 shrink-0 place-items-center rounded-[5px] text-lg"
            >
                {icon}
            </span>
            <p className="mt-md text-xs font-medium uppercase tracking-[0.08em] text-cream">{label}</p>

            <p className="mt-1 text-2xl font-semibold tracking-tight text-cream">{value}</p>
        </div>
    )
}

export default StatCard