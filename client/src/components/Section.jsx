
const Section = ({ id, title, children }) => {
  return (
    <div id={id} className="scroll-mt-20 py-2xl flex flex-col items-center gap-lg text-center text-white border border-white/30 rounded-md bg-cover bg-center" >
      <h2 className="font-hand font-extrabold text-4xl text-yellow-200">{title}</h2>
      {children}
    </div>
  )
}

export default Section