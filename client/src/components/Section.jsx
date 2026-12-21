const Section = ({ id, kicker, title, children }) => {
  return (
    <section id={id} className="scroll-mt-20 flex flex-col gap-xl border-t border-dashed border-chalk/30 py-2xl">
      <div className="flex items-baseline gap-md">
        
        <h2 className="w-full text-5xl text-chalk text-center">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export default Section
