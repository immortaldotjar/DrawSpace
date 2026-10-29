const Input = ({ label, type = "text", name, value, onChange, placeholder }) => {
  return (
    <label htmlFor={name} className="flex flex-col gap-1 text-sm text-muted">
      {label}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="input"
      />
    </label>
  )
}

export default Input