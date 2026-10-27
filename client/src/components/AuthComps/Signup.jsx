import { useState } from "react"
import { Link } from "react-router"
import Input from "../Input"
import Button from "../Button"


const Signup = () => {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit} className={`auth-card `} >
      <h1 className="text-xl font-semibold text-neutral-100 text-center">Create account</h1>

      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter a username" />
      <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
      <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" />

      <Button type="submit" className="w-full">Sign up</Button>

      <p className="text-sm text-muted text-center">
        Already have an account? <Link to="/login" className="text-neutral-100 underline">Log in</Link>
      </p>
    </form>
  )
}

export default Signup