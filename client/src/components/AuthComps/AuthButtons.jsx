import { useNavigate } from "react-router"
import Button from "../Button"

const AuthButtons = () => {
    const navigate = useNavigate()

    return (
        <div className="fixed top-xs right-xs row-sm z-20 font-hand" >
            <Button onClick={() => navigate("/signin")} >Sign in</Button>
            <Button onClick={() => navigate("/signup")} >Sign up</Button>
        </div>
    )
}

export default AuthButtons