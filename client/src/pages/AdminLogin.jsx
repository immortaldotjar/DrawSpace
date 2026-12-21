import { useState } from "react"
import { useNavigate } from "react-router"
import api from "../../api/axios"
import AuthCard from "../components/AuthComps/AuthCard"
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
        <AuthCard title="Admin log in" onSubmit={handleSubmit} error={error}>
            <label>
                Email
                <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter admin email" />
            </label>
            <label>
                Password
                <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" />
            </label>
            <button type="submit">Log in</button>
        </AuthCard>
    )
}

export default AdminLogin