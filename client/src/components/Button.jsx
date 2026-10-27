import React from "react"

const Button = ({ children, type = "button", onClick, variant = "primary", className = "" }) => {
  const variants = {
    primary: "btn-dark ",
    outline: "btn-outline",
  }

  return (
    <button type={type} onClick={onClick} className={`pill text-sm font-medium bg-white/10 ${variants[variant]} ${className}`}>
      {children}
    </button>
  )
}

export default Button