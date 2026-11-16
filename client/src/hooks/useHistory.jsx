import { useCallback, useEffect, useRef, useState } from "react"
import { applyOps, makePatch } from "../components/CanvasComps/elementOps"

const LIMIT = 100

const useHistory = (elements, setElements, boardId) => {
    const [gesturing, setGesturing] = useState(false)
    const [counts, setCounts] = useState({ undo: 0, redo: 0 })

    const undoRef = useRef([])
    const redoRef = useRef([])
    const baseRef = useRef(elements)
    const elementsRef = useRef(elements)

    const sync = () => setCounts({ undo: undoRef.current.length, redo: redoRef.current.length })

    const reset = useCallback((list) => {
        undoRef.current = []
        redoRef.current = []
        baseRef.current = list
        setCounts({ undo: 0, redo: 0 })
    }, [])

    const absorb = useCallback((ops) => {
        baseRef.current = applyOps(baseRef.current, ops)
    }, [])

    useEffect(() => {
        elementsRef.current = elements
    })

    useEffect(() => {
        reset(elementsRef.current)
    }, [boardId, reset])

    useEffect(() => {
        if (gesturing) return

        const patch = makePatch(baseRef.current, elements)
        if (patch.empty) return

        baseRef.current = elements
        undoRef.current = [...undoRef.current.slice(-(LIMIT - 1)), patch]
        redoRef.current = []
        sync()
    }, [elements, gesturing])

    const undo = useCallback(() => {
        const patch = undoRef.current.pop()
        if (!patch) return

        redoRef.current.push(patch)
        const next = applyOps(elementsRef.current, patch.undo)
        baseRef.current = applyOps(baseRef.current, patch.undo)
        setElements(next)
        sync()
    }, [setElements])

    const redo = useCallback(() => {
        const patch = redoRef.current.pop()
        if (!patch) return

        undoRef.current.push(patch)
        const next = applyOps(elementsRef.current, patch.redo)
        baseRef.current = applyOps(baseRef.current, patch.redo)
        setElements(next)
        sync()
    }, [setElements])

    return {
        undo, redo, reset, absorb,
        canUndo: counts.undo > 0,
        canRedo: counts.redo > 0,
        onGesture: setGesturing,
    }
}

export { useHistory }