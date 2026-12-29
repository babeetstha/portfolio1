// A small read-only SQL engine over the career data. It covers SELECT with
// WHERE, ORDER BY and LIMIT, which is all a visitor needs, and nothing leaves the page.
import { certifications, education, experiences, projects, skillGroups } from '../data.js'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const sortable = text => {
  const [month, year] = text.split(' ')
  const n = MONTHS.indexOf(month) + 1
  return n && year ? `${year}-${String(n).padStart(2, '0')}` : text.toLowerCase()
}

export const TABLES = {
  experience: experiences.map(j => {
    const [from, to] = j.duration.split(' – ')
    return { role: j.role, company: j.company, started: sortable(from), ended: sortable(to), type: j.type }
  }),
  skills: skillGroups.flatMap(g => g.skills.map(skill => ({ skill, area: g.title }))),
  projects: projects.map(p => ({ title: p.title, stack: p.meta, description: p.body })),
  education: education.map(e => ({ title: e.title, school: e.body, dates: e.meta })),
  certificates: certifications.map(c => ({ title: c.title, issuer: c.body, issued: sortable(c.meta.replace('Issued ', '')) })),
}

const TOKEN = /\s*(?:('(?:[^']|'')*')|(\d+(?:\.\d+)?)|([A-Za-z_][\w]*)|(<>|!=|<=|>=|[=<>*,();]))/y
const WRITES = /^(insert|update|delete|drop|alter|create|truncate|grant|merge)$/i

function tokenize(sql) {
  const out = []
  TOKEN.lastIndex = 0
  while (sql.slice(TOKEN.lastIndex).trim()) {
    const at = TOKEN.lastIndex
    const m = TOKEN.exec(sql)
    if (!m) throw new Error(`I can't read this part: ${sql.slice(at).trim().slice(0, 20)}`)
    if (m[1] != null) out.push({ type: 'value', value: m[1].slice(1, -1).replaceAll("''", "'") })
    else if (m[2] != null) out.push({ type: 'value', value: Number(m[2]) })
    else if (m[3] != null) out.push({ type: 'word', value: m[3] })
    else out.push({ type: 'mark', value: m[4] })
  }
  return out
}

function compare(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  // Like SQL Server's usual collation, text ignores upper and lower case.
  return String(a).localeCompare(String(b), 'en', { sensitivity: 'base' })
}
const like = pattern => new RegExp(`^${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('%', '.*').replaceAll('_', '.')}$`, 'is')

/** Runs a query. Returns { columns, rows } or throws an Error worth showing to the visitor. */
export function runSql(sql) {
  const tokens = tokenize(sql)
  let at = 0
  const peek = word => tokens[at] && tokens[at].type !== 'value' && String(tokens[at].value).toLowerCase() === word
  const take = word => (peek(word) ? tokens[at++] : null)
  const need = word => {
    if (!take(word)) throw new Error(`Expected ${word.toUpperCase()}${tokens[at] ? ` before "${tokens[at].value}"` : ' at the end'}.`)
  }

  if (!tokens.length) throw new Error('Type a query first, such as SELECT * FROM experience;')
  if (WRITES.test(tokens[0].value)) throw new Error('This database is read only. Changes need approval from the DBA.')
  if (take('show')) {
    need('tables')
    return { columns: ['table', 'rows'], rows: Object.entries(TABLES).map(([name, rows]) => [name, rows.length]) }
  }
  need('select')
  const distinct = Boolean(take('distinct'))
  const picks = []
  let count = false
  if (take('count')) {
    need('(')
    need('*')
    need(')')
    count = true
  } else if (!take('*')) {
    do {
      if (tokens[at]?.type !== 'word' || peek('from')) throw new Error('List the columns you want, or use * for all of them.')
      picks.push(tokens[at++].value.toLowerCase())
    } while (take(','))
  }
  need('from')
  const name = String(tokens[at++]?.value ?? '').toLowerCase()
  const table = Object.hasOwn(TABLES, name) ? TABLES[name] : null
  if (!table) throw new Error(`There is no table called "${name}". Try ${Object.keys(TABLES).join(', ')}.`)
  const all = Object.keys(table[0])
  const column = c => {
    const found = String(c).toLowerCase()
    if (!all.includes(found)) throw new Error(`${name} has no column "${c}". It has ${all.join(', ')}.`)
    return found
  }
  const columns = picks.length ? picks.map(column) : all

  const test = () => {
    if (take('not')) {
      const inner = test()
      return row => !inner(row)
    }
    if (take('(')) {
      const inner = either()
      need(')')
      return inner
    }
    if (tokens[at]?.type !== 'word') throw new Error('Start each condition with a column name.')
    const col = column(tokens[at++].value)
    const negate = Boolean(take('not'))
    const op = String(tokens[at++]?.value ?? '').toLowerCase()
    const right = tokens[at++]
    if (right?.type !== 'value') throw new Error("Put text in single quotes, like 'Oracle'.")
    if (op === 'like') {
      const pattern = like(String(right.value))
      return row => pattern.test(row[col]) !== negate
    }
    const ops = { '=': d => d === 0, '!=': d => d !== 0, '<>': d => d !== 0, '<': d => d < 0, '>': d => d > 0, '<=': d => d <= 0, '>=': d => d >= 0 }
    if (!Object.hasOwn(ops, op) || negate) throw new Error('Use =, <>, <, >, <=, >= or LIKE to compare.')
    return row => ops[op](compare(row[col], right.value))
  }
  const both = () => {
    let left = test()
    while (take('and')) {
      const a = left
      const b = test()
      left = row => a(row) && b(row)
    }
    return left
  }
  const either = () => {
    let left = both()
    while (take('or')) {
      const a = left
      const b = both()
      left = row => a(row) || b(row)
    }
    return left
  }

  let rows = [...table]
  if (take('where')) rows = rows.filter(either())
  if (take('order')) {
    need('by')
    const keys = []
    do {
      const col = column(tokens[at++]?.value ?? '')
      const down = Boolean(take('desc'))
      if (!down) take('asc')
      keys.push([col, down ? -1 : 1])
    } while (take(','))
    rows.sort((a, b) => keys.reduce((d, [col, way]) => d || compare(a[col], b[col]) * way, 0))
  }
  let result = count ? [[rows.length]] : rows.map(row => columns.map(c => row[c]))
  if (distinct && !count) result = [...new Map(result.map(r => [JSON.stringify(r), r])).values()]
  if (take('limit')) {
    const n = tokens[at++]?.value
    if (!Number.isInteger(n)) throw new Error('LIMIT needs a whole number.')
    result = result.slice(0, n)
  }
  take(';')
  if (tokens[at]) throw new Error(`This console doesn't support "${tokens[at].value}" there. It knows SELECT, WHERE, ORDER BY and LIMIT.`)
  return { columns: count ? ['count'] : columns, rows: result }
}
