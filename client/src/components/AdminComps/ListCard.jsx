const ListCard = ({ title, rows, empty = "Nothing to show" }) => {
    return (
        <section className="flex flex-col gap-sm rounded-[5px] border border-white/10 bg-[#292932] p-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-sm">
                <h2 className="font-hand text-xl text-cream">{title}</h2>
            </div>

            {rows.length === 0 && <p className="py-md text-center text-sm text-cream/70">{empty}</p>}

            <ul>
                {rows.map((row, index) => (
                    <li key={`${row.label}-${index}`} className="row-sm justify-between gap-md border-t border-white/10 py-xs text-sm first:border-0">
                        <div className="min-w-0">
                            <p className="truncate text-cream">{row.label}</p>
                            {row.sub && <p className="truncate text-xs text-cream/70">{row.sub}</p>}
                        </div>

                        <span className="shrink-0 text-note-yellow">{row.value}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default ListCard