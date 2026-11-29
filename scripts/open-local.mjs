// Opens the local Supabase tools in the browser: Studio (the database) and
// Mailpit (the emails local auth sends). Ports are read from
// supabase/config.toml, so they never drift.
//
//   pnpm db:open           both
//   pnpm db:open studio    only Studio
//   pnpm db:open mail      only Mailpit

import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"

/** Tool name → its section in supabase/config.toml. */
const TOOLS = { studio: "studio", mail: "local_smtp" }

const OPENER = { darwin: ["open"], win32: ["cmd", "/c", "start", ""] }[
  process.platform
] ?? ["xdg-open"]

/** The first `port = N` of each `[section]`. */
function readPorts() {
  const config = readFileSync(
    new URL("../supabase/config.toml", import.meta.url),
    "utf8",
  )
  const ports = {}
  let section = ""
  for (const line of config.split("\n").map((text) => text.trim())) {
    const header = /^\[([^\]]+)\]$/.exec(line)
    if (header) {
      section = header[1]
      continue
    }
    const port = /^port\s*=\s*(\d+)/.exec(line)
    if (port && !(section in ports)) ports[section] = Number(port[1])
  }
  return ports
}

async function isUp(url) {
  try {
    await fetch(url, { signal: AbortSignal.timeout(2000) })
    return true
  } catch {
    return false
  }
}

const requested = process.argv.slice(2)
const names = requested.length > 0 ? requested : Object.keys(TOOLS)
const ports = readPorts()
let failed = false

for (const name of names) {
  const section = TOOLS[name]
  const port = section && ports[section]
  if (!port) {
    console.error(
      `Unknown tool "${name}". Use one of: ${Object.keys(TOOLS).join(", ")}.`,
    )
    process.exit(1)
  }

  const url = `http://127.0.0.1:${port}`
  if (!(await isUp(url))) {
    console.error(
      `${name}: nothing answers at ${url}. Start the local Supabase with \`pnpm db:start\`.`,
    )
    failed = true
    continue
  }

  const [command, ...args] = OPENER
  spawn(command, [...args, url], { stdio: "ignore", detached: true }).unref()
}

if (failed) process.exit(1)
