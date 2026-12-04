const { getSupabaseConfig } = require("../lib/supabase")

module.exports = function handler(_request, response) {
  let supabaseConfigured = false
  try {
    getSupabaseConfig()
    supabaseConfigured = true
  } catch {
    supabaseConfigured = false
  }

  response.setHeader("Access-Control-Allow-Origin", "*")
  response.status(200).json({
    ok: true,
    service: "fil-rouge-api",
    runtime: "vercel-serverless",
    supabaseConfigured,
  })
}
