import { createContext, useContext, useEffect, useState } from "react"
import api from "../../api/axios"

import { clearBoardCache } from "../components/WorkspaceComps/boardStorage"
const AuthContext = createContext()

const readCachedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("drawspace_user"))
  } catch {
    return null
  }
}

const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("drawspace_token"))
  const [user, setUser] = useState(() => (localStorage.getItem("drawspace_token") ? readCachedUser() : null))
  const [loading, setLoading] = useState(true)

  const saveProfile = ({ _id, name, email }) => {
    const profile = { _id, name, email }
    localStorage.setItem("drawspace_user", JSON.stringify(profile))
    setUser(profile)
  }

  const saveSession = (data) => {
    localStorage.setItem("drawspace_token", data.token)
    saveProfile(data)
    setToken(data.token)
  }

    const clearSession = () => {
    localStorage.removeItem("drawspace_token")
    localStorage.removeItem("drawspace_user")
    clearBoardCache()
    setToken(null)
    setUser(null)
  }


  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const res = await api.get("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        })
        saveProfile(res.data)
      } catch (err) {
        if (err.response?.status === 401) clearSession()
      }
      setLoading(false)
    }
    verify()
  }, [token])

  const signin = async (email, password) => {
    const res = await api.post("/auth/signin", { email, password })
    saveSession(res.data)
  }

  const signup = async (name, email, password) => {
    const res = await api.post("/auth/signup", { name, email, password })
    saveSession(res.data)
  }

  const logout = () => {
    clearSession()
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, signin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthProvider }
export const useAuth = () => useContext(AuthContext)