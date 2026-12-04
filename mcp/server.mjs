#!/usr/bin/env node
// Tiny MCP server (stdio, JSON-RPC 2.0, no dependencies).
// Tools read an attendance CSV exported from Crypt Check-in.
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const DEFAULT_PATH = process.env.ATTENDANCE_CSV || 'attendance.csv'

function splitLine(line) {
  const out = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ }
      else if (c === '"') q = false
      else cur += c
    } else if (c === '"') q = true
    else if (c === ',') { out.push(cur.trim()); cur = '' }
    else cur += c
  }
  out.push(cur.trim())
  return out
}

export function readAttendance(path) {
  const lines = readFileSync(path, 'utf8').split(/\r?\n/).filter((l) => l.trim())
  const head = splitLine(lines[0] || '')
  return lines.slice(1).map((l) => {
    const c = splitLine(l)
    return Object.fromEntries(head.map((h, i) => [h, c[i] ?? '']))
  })
}

const pathArg = { type: 'object', properties: { path: { type: 'string', description: 'Path to attendance.csv' } } }

const tools = {
  who_is_still_buried: {
    description: 'List guests who have not checked in yet (status "buried").',
    inputSchema: pathArg,
    run: (rows) => {
      const buried = rows.filter((r) => r.status === 'buried')
      if (!buried.length) return 'Everyone has risen. The crypt is empty.'
      return `${buried.length} still buried:\n` + buried.map((r) => `- ${r.name} (${r.ticket || 'no ticket'})`).join('\n')
    },
  },
  attendance_summary: {
    description: 'Count risen and buried guests.',
    inputSchema: pathArg,
    run: (rows) => {
      const risen = rows.filter((r) => r.status === 'risen').length
      return `${risen} risen, ${rows.length - risen} buried, ${rows.length} total.`
    },
  },
}

const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n')

function handle(req) {
  const { id, method, params } = req
  if (method === 'initialize')
    return send({ id, result: { protocolVersion: params?.protocolVersion || '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'crypt-checkin', version: '1.0.0' } } })
  if (method === 'tools/list')
    return send({ id, result: { tools: Object.entries(tools).map(([name, t]) => ({ name, description: t.description, inputSchema: t.inputSchema })) } })
  if (method === 'tools/call') {
    const tool = tools[params?.name]
    if (!tool) return send({ id, error: { code: -32602, message: `Unknown tool ${params?.name}` } })
    try {
      const rows = readAttendance(params?.arguments?.path || DEFAULT_PATH)
      return send({ id, result: { content: [{ type: 'text', text: tool.run(rows) }] } })
    } catch (e) {
      return send({ id, result: { isError: true, content: [{ type: 'text', text: `Could not read the attendance scroll: ${e.message}. Export attendance.csv from the app first.` }] } })
    }
  }
  if (id !== undefined) send({ id, result: {} })
}

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return
  try { handle(JSON.parse(line)) } catch { /* ignore malformed input */ }
})
