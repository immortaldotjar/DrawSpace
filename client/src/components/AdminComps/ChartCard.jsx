const ChartCard = ({ title, className = "", children }) => {
    return (
        <section className={`surface panel borderPanel p-md flex flex-col gap-md ${className}`}>
            <h2 className="text-sm text-neutral-100">{title}</h2>
            <div className="h-64 text-white/50">{children}</div>
        </section>
    )
}

export default ChartCard