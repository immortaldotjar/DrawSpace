import { useEffect } from "react"
import { useNavigate, useParams } from "react-router"
import toast from "react-hot-toast"
import { useAuth } from "../context/AuthContext"
import { JOIN_KEY } from "../components/WorkspaceComps/boardStorage"

const JoinBoard = () => {
    const { code } = useParams()
    const { user, loading } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        if (loading) return

        sessionStorage.setItem(JOIN_KEY, code)

        if (!user) toast("Sign in to join this board")

        navigate(user ? "/blackboard" : "/signin", { replace: true })
    }, [loading, user, code, navigate])

    return null
}

export default JoinBoard