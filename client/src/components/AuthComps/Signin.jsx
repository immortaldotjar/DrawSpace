import { useState } from "react"
import { Link, useNavigate } from "react-router"
import AuthCard from "./AuthCard"
import { useAuth } from "../../context/AuthContext"

const Signin = () => {
  const { signin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (!email.trim() || !password) {
      setError("Email and password are required")
      return
    }

    try {
      await signin(email, password)
      navigate("/blackboard")
    } catch (err) {
      const status = err.response?.status
      if (status === 400 || status === 401 || status === 429) {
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
    <AuthCard title="Log in" onSubmit={handleSubmit} error={error}>
      <label>
        Email
        <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
      </label>
      <label>
        Password
        <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />
      </label>
      <button type="submit">Log in</button>
      <p>
        New here? <Link to="/signup">Sign up</Link>
      </p>
    </AuthCard>
  )
}

export default Signin