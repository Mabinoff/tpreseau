const { supabaseFetch } = require("../lib/supabase")

function cors(response) {
  response.setHeader("Access-Control-Allow-Origin", "*")
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
  response.setHeader("Access-Control-Allow-Headers", "Content-Type")
}

module.exports = async function handler(request, response) {
  cors(response)

  if (request.method === "OPTIONS") {
    response.status(204).end()
    return
  }

  try {
    if (request.method === "GET") {
      const notes = await supabaseFetch(
        "/notes?select=id,body,created_at&order=created_at.desc&limit=50"
      )
      response.status(200).json({ notes: notes || [] })
      return
    }

    if (request.method === "POST") {
      const body =
        typeof request.body === "string"
          ? JSON.parse(request.body || "{}")
          : request.body || {}
      const text = String(body.body || "").trim()
      if (!text || text.length > 200) {
        response.status(400).json({
          error: "Champ body requis (1–200 caractères)",
        })
        return
      }
      const inserted = await supabaseFetch("/notes", {
        method: "POST",
        body: JSON.stringify({ body: text }),
      })
      response.status(201).json({ note: Array.isArray(inserted) ? inserted[0] : inserted })
      return
    }

    response.status(405).json({ error: "Method not allowed" })
  } catch (err) {
    const status = err.statusCode || 500
    response.status(status).json({
      error: err.message || "Erreur serveur",
      details: err.details || undefined,
    })
  }
}
