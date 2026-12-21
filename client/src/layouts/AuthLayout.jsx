import { Link, Outlet, useLocation } from "react-router"
import { TbWriting as Draw } from "react-icons/tb"

import bg from "../assets/bg.svg"
const copy = {
  "/signin": { tag: "welcome back", title: "Pick up where you left off.", text: "Log in to open your boards and draw with others." },
  "/signup": { tag: "free and open source", title: "Make a space for your ideas.", text: "Create an account to keep a workspace of boards and share them live." },
  "/admin/login": { tag: "admins only", title: "Keep DrawSpace healthy.", text: "Sign in to see usage, storage and live activity." },
}

const AuthLayout = () => {
  const { pathname } = useLocation()
  const page = copy[pathname] ?? copy["/signin"]

  return (
    <div className="flex min-h-screen flex-col bg-ink  font-hand text-chalk bg-center bg-cover bg-" style={{backgroundImage : `url(${bg})`}} >
      <header className="mx-auto w-full max-w-6xl px-md py-md md:px-xl">
        <Link to="/" className="row-sm w-fit text-3xl">
          <Draw className="text-accent" />
          DrawSpace
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-2xl px-md py-xl md:grid-cols-2 md:px-xl">
        <aside className="stack-sm gap-lg">
          <p className="-rotate-2 text-2xl text-accent">{page.tag}</p>

          <h2 className="text-5xl leading-none md:text-7xl">
            <span className="relative inline-block">
              {page.title}
            
            </span>
          </h2>

          <p className="max-w-prose text-2xl text-chalk/80">{page.text}</p>

          {pathname !== "/admin/login" && (
            <Link to="/blackboard" className="w-fit text-xl text-chalk/60 underline underline-offset-8 hover:text-accent hover:decoration-wavy">
              or just draw without an account
            </Link>
          )}
        </aside>

        <div className="w-full">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
