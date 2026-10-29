import Signin from "../components/AuthComps/Signin"
import Signup from "../components/AuthComps/Signup"

const AuthPage = ({ mode }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950">
      {mode === "signup" ? <Signup /> : <Signin />}
    </div>
  )
}

export default AuthPage