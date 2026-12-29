// The terminal's commands, kept free of React so they can be tested alone.
import { certifications, education, experiences, facts, links, projects, skillGroups, summary } from '../data.js'
import { runSql } from './sql.js'

const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const files = (items, text) => Object.fromEntries(items.map(i => [`${slug(i.title ?? i.role)}.txt`, text(i)]))

const HOME = {
  'about.txt': [...summary, '', ...facts.map(([k, v]) => `${k}: ${v}`)].join('\n'),
  experience: files(experiences, j => [`${j.role}, ${j.company}`, `${j.duration} (${j.type})`, '', ...j.responsibilities.map(r => `- ${r}`)].join('\n')),
  'skills.txt': skillGroups.map(g => `${g.title}: ${g.skills.join(', ')}`).join('\n'),
  projects: files(projects, p => `${p.title}\n${p.meta}\n\n${p.body}`),
  education: files([...education, ...certifications], e => `${e.title}\n${e.body}\n${e.meta}`),
  'contact.txt': `Email: ${links.email}\nPhone: ${links.phone}\nLinkedIn: ${links.linkedin}\nGitHub: ${links.github}`,
  'cv.pdf': null,
}
const isDir = node => node && typeof node === 'object'

const HELP = [
  ['ls, cd, cat', 'look around the files'],
  ['open <app>', 'open an app, such as open projects'],
  ['cv', 'open my CV'],
  ['whoami', 'who this computer belongs to'],
  ['theme', 'switch between day and night'],
  ['SELECT ...', 'query my career, such as SELECT * FROM skills;'],
  ['clear', 'clear the screen'],
]
export const COMMANDS = ['help', 'ls', 'cd', 'cat', 'open', 'cv', 'whoami', 'pwd', 'theme', 'date', 'echo', 'clear', 'select']

function resolve(cwd, path = '') {
  const parts = path.startsWith('~') || path.startsWith('/') ? [] : [...cwd]
  for (const part of path.replace(/^~?\/?/, '').split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  let node = HOME
  for (const part of parts) node = isDir(node) && Object.hasOwn(node, part) ? node[part] : undefined
  return { parts, node }
}

export const prompt = cwd => `~${cwd.map(p => `/${p}`).join('')} $`

export function table({ columns, rows }) {
  const cells = [columns, ...rows].map(r => r.map(c => (String(c).length > 44 ? `${String(c).slice(0, 43)}…` : String(c))))
  const widths = columns.map((_, i) => Math.max(...cells.map(r => r[i].length)))
  const line = r => r.map((c, i) => c.padEnd(widths[i])).join('  ').trimEnd()
  return [line(cells[0]), widths.map(w => '-'.repeat(w)).join('  '), ...cells.slice(1).map(line), `${rows.length} row${rows.length === 1 ? '' : 's'}`].join('\n')
}

/** Runs one line. Returns { text, error, cwd, action } with only the parts that apply. */
export function run(line, cwd, apps) {
  const input = line.trim()
  if (!input) return {}
  const [word, ...args] = input.split(/\s+/)
  const command = word.toLowerCase()
  const arg = args.join(' ')

  if (/^(select|show|insert|update|delete|drop|alter|create|truncate)$/.test(command)) {
    try {
      return { text: table(runSql(input)) }
    } catch (e) {
      return { text: e.message, error: true }
    }
  }
  switch (command) {
    case 'help':
      return { text: HELP.map(([a, b]) => `${a.padEnd(14)}${b}`).join('\n') }
    case 'ls': {
      const { node } = resolve(cwd, arg)
      if (node === undefined) return { text: `ls: no such folder: ${arg}`, error: true }
      return { text: isDir(node) ? Object.entries(node).map(([k, v]) => (isDir(v) ? `${k}/` : k)).join('\n') : arg }
    }
    case 'cd': {
      const { parts, node } = resolve(cwd, arg)
      if (!isDir(node)) return { text: `cd: not a folder: ${arg}`, error: true }
      return { cwd: parts }
    }
    case 'cat': {
      if (!arg) return { text: 'cat: which file? Try cat about.txt', error: true }
      const { node, parts } = resolve(cwd, arg)
      if (parts.at(-1) === 'cv.pdf' && node === null) return { text: 'Opening my CV instead, it reads better that way.', action: { open: 'cv' } }
      if (isDir(node)) return { text: `cat: ${arg} is a folder. Try ls ${arg}`, error: true }
      return node === undefined ? { text: `cat: no such file: ${arg}`, error: true } : { text: node }
    }
    case 'open': {
      const id = slug(arg.replace(/\.\w+$/, ''))
      if (!arg || !apps.includes(id)) return { text: `open: choose one of ${apps.join(', ')}`, error: true }
      return { text: `Opening ${id}`, action: { open: id } }
    }
    case 'cv':
      return { text: 'Opening cv.pdf', action: { open: 'cv' } }
    case 'whoami':
      return { text: 'Babit Shrestha, Database Administrator at F1Soft International' }
    case 'pwd':
      return { text: `~${cwd.map(p => `/${p}`).join('')}` }
    case 'theme':
      return { text: 'Switched the time of day', action: { theme: true } }
    case 'date':
      return { text: new Date().toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' }) }
    case 'echo':
      return { text: arg }
    case 'clear':
      return { action: { clear: true } }
    case 'sudo':
      return { text: 'Nice try. Access requests go through the DBA.', error: true }
    case 'exit':
      return { action: { exit: true } }
    default:
      return { text: `${word}: command not found. Type help to see what works.`, error: true }
  }
}

/** Completes the last word when there is exactly one match, or as far as the matches agree. */
export function complete(line, cwd, apps) {
  const words = line.split(' ')
  const last = words.pop()
  let options
  if (!words.length) options = COMMANDS
  else if (words[0] === 'open') options = apps
  else {
    const cut = last.lastIndexOf('/') + 1
    const { node } = resolve(cwd, last.slice(0, cut))
    options = isDir(node) ? Object.entries(node).map(([k, v]) => last.slice(0, cut) + k + (isDir(v) ? '/' : '')) : []
  }
  const matches = options.filter(o => o.startsWith(last))
  if (!matches.length) return line
  let shared = matches[0]
  for (const m of matches) while (!m.startsWith(shared)) shared = shared.slice(0, -1)
  const end = matches.length === 1 && !shared.endsWith('/') ? ' ' : ''
  return [...words, shared + end].join(' ')
}
