import NavBar from "../components/NavBar"
import Hero from "../components/HomeComps/Hero"
import BoardSection from "../components/HomeComps/BoardSection"
import About from "../components/HomeComps/About"
import Contact from "../components/HomeComps/Contact"
import Footer from "../components/Footer"
import { useNavigate } from "react-router"

const Home = ({ onEnter }) => {
  const navigate = useNavigate()

  const handleStart = () => {
    onEnter()
    navigate("/blackboard")
  }

  const handleSectionNavigate = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="min-h-screen bg-dark frame">
      <div className="surface frame">
        <NavBar onStart={handleStart} onNavigate={handleSectionNavigate} />

        <div id="home" className="scroll-mt-20">
          <Hero onStart={handleStart} onNavigate={handleSectionNavigate} />
        </div>

        <BoardSection onStart={handleStart} />
        <About />
        <Contact />
        <Footer />
      </div>
    </div>
  )
}

export default Home