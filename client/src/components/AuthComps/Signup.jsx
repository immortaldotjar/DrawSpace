import { useState } from "react"
import { Link, useNavigate } from "react-router"
import Input from "../Input"
import Button from "../Button"
import { useAuth } from "../../context/AuthContext"

const Signup = () => {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (!name.trim() || !email.trim() || !password) {
      setError("All fields are required")
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    try {
      await signup(name, email, password)
      navigate("/blackboard")
    } catch (err) {
      const status = err.response?.status
      if (status === 400 || status === 429) {
        setError(err.response.data.message)
      } else if (!err.response) {
        setError(
          navigator.onLine
            ? "Can't reach the server right now. Please try again in a moment."
            : "You seem to be offline. Please check your connection."
        )
      } else {
        setError("Something went wrong. Please try again.")
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`auth-card `} >
      <h1 className="text-xl font-semibold text-neutral-100 text-center">Create account</h1>
      <Input label="Name" name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a username" />
      <Input label="Email" type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
      <Input label="Password" type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" className="w-full">Sign up</Button>

      <p className="text-sm text-muted text-center">
        Already have an account? <Link to="/signin" className="text-neutral-100 underline">Log in</Link>
      </p>
    </form>
  )
}

export default Signup