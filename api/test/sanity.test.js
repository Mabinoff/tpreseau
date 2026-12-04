const { describe, it } = require("node:test")
const assert = require("node:assert/strict")

describe("fil-rouge-api", () => {
  it("exports health handler", () => {
    const handler = require("../api/health")
    assert.equal(typeof handler, "function")
  })

  it("exports notes handler", () => {
    const handler = require("../api/notes")
    assert.equal(typeof handler, "function")
  })
})
