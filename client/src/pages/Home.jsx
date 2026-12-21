import NavBar from "../components/NavBar"
import Hero from "../components/HomeComps/Hero"
import BoardSection from "../components/HomeComps/BoardSection"
import Features from "../components/HomeComps/Features"
import HowItWorks from "../components/HomeComps/HowItWorks"
import Together from "../components/HomeComps/Together"
import About from "../components/HomeComps/About"
import Faq from "../components/HomeComps/Faq"
import CallToAction from "../components/HomeComps/CallToAction"
import Contact from "../components/HomeComps/Contact"
import Footer from "../components/Footer"
import { useNavigate } from "react-router"

import bg from "../assets/bg.svg"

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
    <div className="min-h-screen bg-ink font-hand text-chalk bg-center bg-cover bg-" style={{backgroundImage : `url(${bg})`}}>
      <NavBar onStart={handleStart} onNavigate={handleSectionNavigate} />

      <main className="mx-auto max-w-6xl px-md md:px-xl">
        <Hero onStart={handleStart} onNavigate={handleSectionNavigate} />
        <BoardSection onStart={handleStart} />
        <Features />
        <HowItWorks />
        <Together />
        <About />
        <Faq />
        <CallToAction onStart={handleStart} />
        <Contact />
      </main>

      <Footer />
    </div>
  )
}

export default Home
