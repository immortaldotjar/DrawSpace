const StatCard = ({ label, value, icon, accent }) => {
    return (
        <div className="surface panel borderPanel p-md flex items-center gap-md bg-dark">
            <span
                style={{ color: "var(--color-dark)", backgroundColor: accent }}
                className="grid size-10 shrink-0 place-items-center rounded-[8px] text-xl"
            >
                {icon}
            </span>

            <div className="min-w-0">
                <p className="text-xs text-cream/70">{label}</p>
                <p className="text-2xl font-semibold text-cream">{value}</p>
            </div>
        </div>
    )
}

export default StatCard