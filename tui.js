const TIMEOUT_MS = 30000

function clean(value, fallback) {
  if (typeof value !== "string") return fallback
  const text = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim()
  return text || fallback
}

const tui = async (api) => {
  let focused = true
  const active = new Set()
  const errored = new Set()
  const questions = new Set()
  const permissions = new Set()

  const onFocus = () => {
    focused = true
  }
  const onBlur = () => {
    focused = false
  }
  api.renderer.on("focus", onFocus)
  api.renderer.on("blur", onBlur)
  api.lifecycle.onDispose(() => {
    api.renderer.off("focus", onFocus)
    api.renderer.off("blur", onBlur)
  })

  const notify = (sessionID, message) => {
    if (focused) return
    const session = sessionID ? api.state.session.get(sessionID) : undefined
    if (session?.parentID) return
    Bun.spawn(
      [
        "notify-send",
        "--app-name=opencode",
        `--expire-time=${TIMEOUT_MS}`,
        clean(session?.title, "opencode"),
        message,
      ],
      { stdin: "ignore", stdout: "ignore", stderr: "ignore" },
    )
  }

  api.event.on("question.asked", (event) => {
    if (questions.has(event.properties.id)) return
    questions.add(event.properties.id)
    notify(event.properties.sessionID, "Question needs input")
  })
  api.event.on("question.replied", (event) => questions.delete(event.properties.requestID))
  api.event.on("question.rejected", (event) => questions.delete(event.properties.requestID))

  api.event.on("permission.asked", (event) => {
    if (permissions.has(event.properties.id)) return
    permissions.add(event.properties.id)
    notify(event.properties.sessionID, "Permission needs input")
  })
  api.event.on("permission.replied", (event) => permissions.delete(event.properties.requestID))

  api.event.on("session.status", (event) => {
    const sessionID = event.properties.sessionID
    if (event.properties.status.type === "busy" || event.properties.status.type === "retry") {
      active.add(sessionID)
      errored.delete(sessionID)
      return
    }
    if (event.properties.status.type !== "idle" || !active.delete(sessionID)) return
    if (errored.delete(sessionID)) return
    notify(sessionID, "Session done")
  })

  api.event.on("session.error", (event) => {
    const sessionID = event.properties.sessionID
    if (!sessionID || !active.has(sessionID)) return
    errored.add(sessionID)
    const error = event.properties.error
    const message =
      error?.name === "MessageAbortedError"
        ? "Session aborted"
        : error?.data?.message === "SSE read timed out"
          ? "Model stopped responding"
          : "Session error"
    notify(sessionID, message)
  })
}

export default {
  id: "opencode-linux-kde-timed-notifications",
  tui,
}
