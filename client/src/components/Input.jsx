const Input = ({ label, type = "text", name, value, onChange, placeholder }) => {
  return (
    <label htmlFor={name} className="flex flex-col gap-xs text-xl text-chalk/80">
      {label}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border-b-2 border-dashed border-chalk/40 bg-transparent py-xs text-2xl text-chalk outline-none placeholder:text-chalk/30 focus:border-accent"
      />
    </label>
  )
}

export default Input
