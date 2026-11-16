const diffElements = (prev, next) => {
    const before = new Map(prev.map((ele) => [ele.id, ele]))
    const after = new Set(next.map((ele) => ele.id))

    return {
        upserts: next.filter((ele) => before.get(ele.id) !== ele),
        removes: prev.filter((ele) => !after.has(ele.id)).map((ele) => ele.id),
    }
}

const applyOps = (elements, { upserts = [], removes = [] }) => {
    const gone = new Set(removes)
    const incoming = new Map(upserts.map((ele) => [ele.id, ele]))

    const kept = elements.filter((ele) => !gone.has(ele.id)).map((ele) => incoming.get(ele.id) ?? ele)
    const existing = new Set(kept.map((ele) => ele.id))

    return [...kept, ...upserts.filter((ele) => !existing.has(ele.id) && !gone.has(ele.id))]
}

const makePatch = (prev, next) => {
    const { upserts, removes } = diffElements(prev, next)
    const before = new Map(prev.map((ele) => [ele.id, ele]))

    return {
        empty: !upserts.length && !removes.length,
        redo: { upserts, removes },
        undo: {
            upserts: [
                ...upserts.filter((ele) => before.has(ele.id)).map((ele) => before.get(ele.id)),
                ...removes.map((id) => before.get(id)),
            ],
            removes: upserts.filter((ele) => !before.has(ele.id)).map((ele) => ele.id),
        },
    }
}

export { diffElements, applyOps, makePatch }