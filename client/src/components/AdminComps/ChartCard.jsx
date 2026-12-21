const ChartCard = ({ title, className = "", children }) => {
    return (
        <section className={`flex flex-col gap-md rounded-[5px] border border-white/10 bg-[#292932] p-md ${className}`}>
            <div className="flex items-center justify-between border-b border-white/10 pb-sm">
                <h2 className="font-hand text-xl text-cream">{title}</h2>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-cream/35">Report</span>
            </div>

            <div className="h-64 text-cream/70">{children}</div>
        </section>
    )
}

export default ChartCard