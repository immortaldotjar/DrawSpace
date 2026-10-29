import { createContext, useContext, useEffect, useState } from "react"
import api from "../../api/axios"

const AuthContext = createContext()

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem("drawspace_token"))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const res = await api.get("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        })
        setUser(res.data)
      } catch (err) {
        localStorage.removeItem("drawspace_token")
        setToken(null)
      }
      setLoading(false)
    }
    loadUser()
  }, [token])

  const signin = async (email, password) => {
    const res = await api.post("/auth/signin", { email, password })
    localStorage.setItem("drawspace_token", res.data.token)
    setToken(res.data.token)
    setUser(res.data)
  }

  const signup = async (name, email, password) => {
    const res = await api.post("/auth/signup", { name, email, password })
    localStorage.setItem("drawspace_token", res.data.token)
    setToken(res.data.token)
    setUser(res.data)
  }

  const logout = () => {
    localStorage.removeItem("drawspace_token")
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, signin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthProvider }
export const useAuth = () => useContext(AuthContext)