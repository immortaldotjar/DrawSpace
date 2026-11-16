import { useCallback, useState } from "react"
import toast from "react-hot-toast"
import Toolbar from "../components/ToolComps/ToolBar"
import Canvas from "../components/CanvasComps/Canvas"
import { DrawProvider } from "../context/DrawContext"
import ZoomControl from "../components/ToolComps/ZoomControl"
import HistoryControl from "../components/ToolComps/HistoryControl"
import Collaborators from "../components/WorkspaceComps/Collaborators"
import { useHistory } from "../hooks/useHistory"
import { useCollab } from "../hooks/useCollab"
import { ViewportProvider } from "../context/ViewportContext"
import { useAuth } from "../context/AuthContext"
import { useWorkspaces } from "../hooks/useWorkspace"
import WorkspaceButton from "../components/WorkspaceComps/WorkspaceButton"
import Panel from "../components/WorkspaceComps/Panel"
import UserMenu from "../components/AuthComps/UserMenu"
import AuthButtons from "../components/AuthComps/AuthButtons"

const Board = () => {
  const { user, token, logout } = useAuth()

  const [panelOpen, setPanelOpen] = useState(false)

  const {
    elements, setElements, workspaces, activeId,
    selectWorkspace, createWorkspace, renameWorkspace, deleteWorkspace, dropWorkspace, shareWorkspace, stopSharing, markStopped, kickMember, syncPending,

  } = useWorkspaces(user, token)

  const history = useHistory(elements, setElements, activeId)

  const activeBoard = workspaces.find((board) => board.id === activeId)

  const handleLoaded = useCallback((list) => {
    setElements(list)
    history.reset(list)
  }, [setElements, history.reset])

  const handleClosed = useCallback((id) => {
    toast("This shared board is no longer available")
    dropWorkspace(id)
  }, [dropWorkspace])

  const handleEnded = useCallback((id) => {
    if (workspaces.find((board) => board.id === id)?.owner === false) {
      toast("The host ended this live session")
      dropWorkspace(id)
      return
    }

    markStopped(id)
  }, [workspaces, dropWorkspace, markStopped])

  const handleKicked = useCallback((id) => {
    toast("You were removed from this board")
    dropWorkspace(id)
  }, [dropWorkspace])

  const collab = useCollab({
    board: activeBoard,
    token,
    elements,
    setElements,
    onLoaded: handleLoaded,
    onRemote: history.absorb,
    onClosed: handleClosed,
    onEnded: handleEnded,
    onKicked: handleKicked,
  })

  const handleShare = async (id) => {
    const link = await shareWorkspace(id)
    if (!link) return

    try {
      await navigator.clipboard.writeText(link)
      toast.success("Invite link copied")
    } catch {
      toast(link, { duration: 10000 })
    }
  }

  const handleClear = () => setElements([])

  const handleSelect = async (id) => {
    if (await selectWorkspace(id)) setPanelOpen(false)
  }

  const handleCreate = () => {
    createWorkspace()
    setPanelOpen(false)
  }

  const handleSignout = async () => {
    if (!(await syncPending())) {
      toast.error(
        navigator.onLine
          ? "Some changes haven't synced yet. Try again in a moment."
          : "You're offline. Reconnect so your changes can sync before signing out."
      )
      return
    }

    setPanelOpen(false)
    logout()
  }

  return (
    <DrawProvider>
      <ViewportProvider>
        <div className="relative w-screen h-screen overflow-hidden">

          {user ? (
            <>
              <WorkspaceButton onClick={() => setPanelOpen((panelOpen) => !panelOpen)} />

              <Panel
                open={panelOpen}
                workspaces={workspaces}
                activeId={activeId}
                userName={user.name}
                onSelect={handleSelect}
                onCreate={handleCreate}
                onRename={renameWorkspace}
                onDelete={deleteWorkspace}
                onShare={handleShare}
                onStop={stopSharing}
                onSignout={handleSignout}
              />

              <UserMenu user={user} onSignout={handleSignout} />
            </>
          ) : (
            <AuthButtons />
          )}

          {!panelOpen && <Toolbar onClear={handleClear} offset={!!user} />}

          <Canvas elements={elements} setElements={setElements} onGesture={history.onGesture} />

          {collab.status !== "off" && (
            <Collaborators
              people={collab.people}
              status={collab.status}
              locked={collab.locked}
              selfId={user?._id}
              isOwner={activeBoard?.owner !== false}
              onKick={(userId) => kickMember(activeId, userId)}
            />
          )}

          <div className="fixed bottom-sm right-sm row-sm z-10">
            <HistoryControl undo={history.undo} redo={history.redo} canUndo={history.canUndo} canRedo={history.canRedo} />
            <ZoomControl />
          </div>
        </div>
      </ViewportProvider>
    </DrawProvider>
  )
}

export default Board