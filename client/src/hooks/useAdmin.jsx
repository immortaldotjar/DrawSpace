import { useCallback, useEffect, useState } from "react"
import api from "../../api/axios"

const ADMIN_KEY = "drawspace_admin_token"

const getAdminToken = () => localStorage.getItem(ADMIN_KEY)
const setAdminToken = (token) => localStorage.setItem(ADMIN_KEY, token)
const clearAdminToken = () => localStorage.removeItem(ADMIN_KEY)

const useAdminStats = () => {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [expired, setExpired] = useState(!getAdminToken())

    const load = useCallback(async () => {
        setLoading(true)
        setError("")

        try {
            const res = await api.get("/admin/stats", { headers: { Authorization: `Bearer ${getAdminToken()}` } })
            setStats(res.data)
        } catch (err) {
            if (err.response?.status === 401) {
                clearAdminToken()
                setExpired(true)
            } else {
                setError("Couldn't load the dashboard. Please try again.")
            }
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        if (!expired) load()
    }, [load, expired])

    return { stats, loading, error, expired, reload: load }
}

export { getAdminToken, setAdminToken, clearAdminToken, useAdminStats }