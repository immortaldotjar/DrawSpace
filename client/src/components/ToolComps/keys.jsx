const isTyping = (e) => {
    const el = e.target
    return Boolean(el?.isContentEditable) || ["INPUT", "TEXTAREA", "SELECT"].includes(el?.tagName)
}

export { isTyping }