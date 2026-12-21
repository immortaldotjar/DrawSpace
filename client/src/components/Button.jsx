import Sketch from "./Sketch"

const Button = ({ children, type = "button", onClick, variant = "primary", className = "" }) => {
  const primary = variant === "primary"

  return (
    <Sketch
      as="button"
      type={type}
      onClick={onClick}
      fill={primary ? "var(--color-chalk)" : undefined}
      dashed={!primary}
      className={`px-xl py-sm text-2xl ${primary ? "text-ink hover:text-brand-dark" : "hover:text-accent"} ${className}`}
    >
      {children}
    </Sketch>
  )
}

export default Button
