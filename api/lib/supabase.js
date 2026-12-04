function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_ANON_KEY
  if (!url || !key) {
    const err = new Error("SUPABASE_URL et SUPABASE_ANON_KEY sont requis")
    err.statusCode = 500
    throw err
  }
  return { url: url.replace(/\/$/, ""), key }
}

async function supabaseFetch(path, options = {}) {
  const { url, key } = getSupabaseConfig()
  const res = await fetch(`${url}/rest/v1${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: options.prefer || "return=representation",
      ...(options.headers || {}),
    },
  })
  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text }
    }
  }
  if (!res.ok) {
    const err = new Error(
      (data && (data.message || data.error_description || data.error)) ||
        `Supabase ${res.status}`
    )
    err.statusCode = res.status
    err.details = data
    throw err
  }
  return data
}

module.exports = { getSupabaseConfig, supabaseFetch }
