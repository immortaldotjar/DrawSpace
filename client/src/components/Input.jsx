import React from "react";

const Input = ({ label, type = "text", value, onChange, placeholder }) => {
  return (
    <label className="flex flex-col gap-1 text-sm text-muted">
      {label}
      <input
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