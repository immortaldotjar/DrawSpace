import { useState } from "react"
import { useNavigate } from "react-router"
import api from "../../api/axios"
import Input from "../components/Input"
import Button from "../components/Button"
import { setAdminToken } from "../hooks/useAdmin"

const AdminLogin = () => {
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
            const res = await api.post("/admin/signin", { email, password })
            setAdminToken(res.data.token)
            navigate("/admin")
        } catch (err) {
            const status = err.response?.status
            if (status === 400 || status === 401 || status === 429 || status === 503) {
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
        <form onSubmit={handleSubmit} className="auth-card">
            <h1 className="text-xl font-semibold text-neutral-100 text-center">Admin log in</h1>

            <Input label="Email" type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter admin email" />
            <Input label="Password" type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" />

            {error && <p className="text-sm text-red-400">{error}</p>}

            <Button type="submit" className="w-full">Log in</Button>
        </form>
    )
}

export default AdminLogin