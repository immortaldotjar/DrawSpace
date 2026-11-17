const ChartCard = ({ title, className = "", children }) => {
    return (
        <section className={`surface panel borderPanel p-md flex flex-col gap-md bg-dark ${className}`}>
            <div className="row-sm justify-between">
                <h2 className="text-xl font-hand font-bold text-cream">{title}</h2>
            </div>

            <div className="h-64 text-cream/70">{children}</div>
        </section>
    )
}

export default ChartCard