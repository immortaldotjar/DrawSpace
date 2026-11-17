const StatCard = ({ label, value }) => {
    return (
        <div className="surface panel borderPanel p-md flex flex-col gap-xs">
            <p className="text-xs text-muted">{label}</p>
            <p className="text-2xl font-semibold text-neutral-100">{value}</p>
        </div>
    )
}

export default StatCard