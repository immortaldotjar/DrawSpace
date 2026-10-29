import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import Toolbar from "../components/ToolComps/ToolBar"
import Canvas from "../components/CanvasComps/Canvas"
import { DrawProvider } from "../context/DrawContext"
import ZoomControl from "../components/ToolComps/ZoomControl"
import { ViewportProvider } from "../context/ViewportContext"
import { useAuth } from "../context/AuthContext"
import api from "../../api/axios"
import WorkspaceButton from "../components/WorkspaceComps/WorkspaceButton"
import Panel from "../components/WorkspaceComps/Panel"

const Board = () => {
  const { user, token } = useAuth()
  const [elements, setElements] = useState([])
  const [panelOpen, setPanelOpen] = useState(false)
  const [workspaces, setWorkspaces] = useState([])
  const [activeId, setActiveId] = useState(null)
  const dirtyRef = useRef(false)

  useEffect(() => {
    const saved = localStorage.getItem("drawspace_elements")
    if (saved) setElements(JSON.parse(saved))
  }, [])

  useEffect(() => {
    if (!user) return

    const fetchBoards = async () => {
      const res = await api.get("/boards", {
        headers: { Authorization: `Bearer ${token}` },
      })
      setWorkspaces(res.data.map((b) => (
        {
          id: b._id,
          name: b.name
        })
      ))
    }

    fetchBoards()
  }, [user, token])

  useEffect(() => {
    dirtyRef.current = true

    const timeout = setTimeout(async () => {
      if (activeId) {
        await api.put(`/boards/${activeId}`, { elements }, {
          headers: { Authorization: `Bearer ${token}` },
        })
      } else {
        localStorage.setItem("drawspace_elements", JSON.stringify(elements))
      }
      dirtyRef.current = false


      
    }, 300)

    return () => clearTimeout(timeout)
  }, [elements, activeId, token])

  const saveBeforeSwitch = async () => {
    if (!dirtyRef.current) return

    toast("Saving your changes before switching...")

    if (activeId) {
      await api.put(`/boards/${activeId}`, { elements }, {
        headers: { Authorization: `Bearer ${token}` },
      })
    } else {
      localStorage.setItem("drawspace_elements", JSON.stringify(elements))
    }

    dirtyRef.current = false
  }

  const handleClear = () => setElements([])

  const handleCreateWorkspace = async () => {
    await saveBeforeSwitch()

    const res = await api.post("/boards", {
      name: `Board ${workspaces.length + 1}`,
      elements: [],
    }, {
      headers: { Authorization: `Bearer ${token}` },
    })

    setWorkspaces((prev) => [...prev, { id: res.data._id, name: res.data.name }])
    setActiveId(res.data._id)
    setElements([])
    setPanelOpen(false)
  }

  const handleSelectWorkspace = async (id) => {
    if (id === activeId) {
      setPanelOpen(false)
      return
    }

    await saveBeforeSwitch()

    const res = await api.get(`/boards/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })

    setActiveId(id)
    setElements(res.data.elements)
    setPanelOpen(false)
  }

  return (
    <DrawProvider>
      <ViewportProvider>
        <div className="relative w-screen h-screen overflow-hidden">
          {user && (
            <>
              <WorkspaceButton onClick={() => setPanelOpen((prev) => !prev)} />
              <Panel
                open={panelOpen}
                workspaces={workspaces}
                activeId={activeId}
                onSelect={handleSelectWorkspace}
                onCreate={handleCreateWorkspace}
              />
            </>
          )}
          {!panelOpen && <Toolbar onClear={handleClear} />}
          <Canvas elements={elements} setElements={setElements} />
          <ZoomControl />
        </div>
      </ViewportProvider>
    </DrawProvider>
  )
}

export default Board