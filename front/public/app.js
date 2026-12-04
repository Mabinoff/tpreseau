const apiBase = (window.FIL_ROUGE_API_BASE || "").replace(/\/$/, "")
const apiBaseEl = document.getElementById("api-base")
const healthOut = document.getElementById("health-out")
const notesEl = document.getElementById("notes")
const notesErr = document.getElementById("notes-err")

apiBaseEl.textContent = apiBase || "(non configuré — renseignez FIL_ROUGE_API_BASE dans config.js)"

async function fetchJson(path, options) {
  if (!apiBase) {
    throw new Error("API non configurée. Indiquez l'URL cloud dans public/config.js (FIL_ROUGE_API_BASE).")
  }
  const res = await fetch(`${apiBase}${path}`, {
    headers: { "Content-Type": "application/json", ...(options && options.headers) },
    ...options,
  })
  const text = await res.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { raw: text }
  }
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || res.statusText
    throw new Error(`${res.status} ${msg}`)
  }
  return data
}

document.getElementById("btn-health").addEventListener("click", async () => {
  healthOut.textContent = "…"
  try {
    const data = await fetchJson("/api/health")
    healthOut.textContent = JSON.stringify(data, null, 2)
  } catch (err) {
    healthOut.textContent = String(err.message || err)
  }
})

async function loadNotes() {
  notesErr.textContent = ""
  notesEl.innerHTML = ""
  try {
    const data = await fetchJson("/api/notes")
    const notes = (data && data.notes) || []
    if (!notes.length) {
      notesEl.innerHTML = "<li><em>Aucune note pour l’instant.</em></li>"
      return
    }
    for (const note of notes) {
      const li = document.createElement("li")
      li.textContent = `${note.body}  ·  ${note.created_at || ""}`
      notesEl.appendChild(li)
    }
  } catch (err) {
    notesErr.textContent = String(err.message || err)
  }
}

document.getElementById("btn-reload").addEventListener("click", loadNotes)

document.getElementById("note-form").addEventListener("submit", async (event) => {
  event.preventDefault()
  notesErr.textContent = ""
  const input = document.getElementById("note-input")
  const body = input.value.trim()
  if (!body) return
  try {
    await fetchJson("/api/notes", {
      method: "POST",
      body: JSON.stringify({ body }),
    })
    input.value = ""
    await loadNotes()
  } catch (err) {
    notesErr.textContent = String(err.message || err)
  }
})

loadNotes().catch(() => {})
