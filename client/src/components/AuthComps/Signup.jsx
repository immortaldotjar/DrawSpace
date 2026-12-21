import { useState } from "react"
import { Link, useNavigate } from "react-router"
import AuthCard from "./AuthCard"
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
    <AuthCard title="Create account" onSubmit={handleSubmit} error={error} >
      <label>
        Name
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a username" />
      </label>
      <label>
        Email
        <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
      </label>
      <label>
        Password
        <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
      </label>
      <button type="submit">Sign up</button>
      <p>
        Already have an account? <Link to="/signin">Log in</Link>
      </p>
    </AuthCard>
  )
}

export default Signup