import { useCallback, useEffect, useState } from "react"
import toast from "react-hot-toast"
import api from "../../api/axios"

const ADMIN_KEY = "drawspace_admin_token"

const getAdminToken = () => localStorage.getItem(ADMIN_KEY)
const setAdminToken = (token) => localStorage.setItem(ADMIN_KEY, token)
const clearAdminToken = () => localStorage.removeItem(ADMIN_KEY)

const adminRequest = (config) => api({ ...config, headers: { Authorization: `Bearer ${getAdminToken()}` } })

const useAdminStats = (onExpired) => {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const load = useCallback(async () => {
        setLoading(true)
        setError("")

        try {
            const res = await adminRequest({ url: "/admin/stats" })
            setStats(res.data)
        } catch (err) {
            if (err.response?.status === 401) {
                clearAdminToken()
                onExpired()
            } else {
                setError("Couldn't load the dashboard. Please try again.")
            }
        } finally {
            setLoading(false)
        }
    }, [onExpired])

    useEffect(() => {
        load()
    }, [load])

    return { stats, loading, error, reload: load }
}

const LIVE_DELAY = 5000

const useAdminLive = (onExpired, enabled) => {
    const [live, setLive] = useState(null)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!enabled) return

        let stopped = false

        const load = async () => {
            try {
                const res = await adminRequest({ url: "/admin/live" })
                if (stopped) return
                setLive(res.data)
                setError("")
            } catch (err) {
                if (stopped) return

                if (err.response?.status === 401) {
                    clearAdminToken()
                    onExpired()
                } else {
                    setError("Couldn't load live data. Retrying...")
                }
            }
        }

        load()
        const interval = setInterval(load, LIVE_DELAY)

        return () => {
            stopped = true
            clearInterval(interval)
        }
    }, [enabled, onExpired])

    return { live, error }
}

const useAdminUsers = (onExpired) => {
    const [search, setSearch] = useState("")
    const [query, setQuery] = useState("")
    const [page, setPage] = useState(1)
    const [data, setData] = useState({ users: [], total: 0, pages: 1 })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const handleFailure = useCallback((err, message) => {
        if (err.response?.status === 401) {
            clearAdminToken()
            onExpired()
            return
        }
        return message
    }, [onExpired])

    useEffect(() => {
        const timeout = setTimeout(() => {
            setQuery(search.trim())
            setPage(1)
        }, 300)

        return () => clearTimeout(timeout)
    }, [search])

    const load = useCallback(async () => {
        setLoading(true)
        setError("")

        try {
            const res = await adminRequest({ url: "/admin/users", params: { search: query, page } })
            setData(res.data)
        } catch (err) {
            setError(handleFailure(err, "Couldn't load users. Please try again.") ?? "")
        } finally {
            setLoading(false)
        }
    }, [query, page, handleFailure])

    useEffect(() => {
        load()
    }, [load])

    const removeUser = async (id) => {
        try {
            await adminRequest({ method: "delete", url: `/admin/users/${id}` })
            toast.success("User deleted")

            if (data.users.length === 1 && page > 1) setPage(page - 1)
            else load()
        } catch (err) {
            const message = handleFailure(err, "Couldn't delete that user. Please try again.")
            if (message) toast.error(message)
        }
    }

    const fetchBoards = async (id) => {
        try {
            const res = await adminRequest({ url: `/admin/users/${id}/boards` })
            return res.data
        } catch (err) {
            handleFailure(err)
            return false
        }
    }

    return { ...data, page, setPage, search, setSearch, loading, error, reload: load, removeUser, fetchBoards }
}

export { getAdminToken, setAdminToken, clearAdminToken, useAdminStats, useAdminLive, useAdminUsers }