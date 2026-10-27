import Login from "../components/AuthComps/Login"
import Signup from "../components/AuthComps/Signup"

import bg from "../assets/loginBg.png"

const AuthPage = ({ mode }) => {
  return (
    <div className={`min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat`} style={{ backgroundImage: `url(${bg})` }}>
      {mode === "signup" ? <Signup /> : <Login />}
    </div>
  )
}

export default AuthPage