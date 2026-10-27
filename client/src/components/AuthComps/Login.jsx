import { useState } from "react"
import { Link } from "react-router"
import Input from "../Input"
import Button from "../Button"

const Login = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit} className="auth-card">
      <h1 className="text-xl font-semibold text-neutral-100 text-center">Log in</h1>

      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
      <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />

      <Button type="submit" className="w-full ">Log in</Button>

      <p className="text-sm text-muted text-center">
        Create an Account <Link to="/signup" className="text-neutral-100 underline">Sign up</Link>
      </p>
    </form>
  )
}

export default Login