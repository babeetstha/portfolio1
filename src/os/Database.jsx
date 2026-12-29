import { useState } from 'react'
import { FiPlay } from 'react-icons/fi'
import { TABLES, runSql } from './sql'

const EXAMPLES = [
  ['Current job', "SELECT role, company, started\nFROM experience\nWHERE ended = 'present';"],
  ['Career so far', 'SELECT role, company, started, ended\nFROM experience\nORDER BY started;'],
  ['Django projects', "SELECT title, stack\nFROM projects\nWHERE stack LIKE '%Django%';"],
  ['Database skills', "SELECT skill, area\nFROM skills\nWHERE area = 'SQL' OR area = 'Databases'\nORDER BY area, skill;"],
]

const attempt = sql => {
  try {
    return runSql(sql)
  } catch (e) {
    return { error: e.message }
  }
}

export default function Database() {
  const [sql, setSql] = useState(EXAMPLES[0][1])
  const [result, setResult] = useState(() => attempt(EXAMPLES[0][1]))

  const go = query => {
    setSql(query)
    setResult(attempt(query))
  }

  return (
    <div className="db-app">
      <aside aria-label="Tables">
        <h3>Tables</h3>
        <ul>
          {Object.entries(TABLES).map(([name, rows]) => (
            <li key={name}><button type="button" onClick={() => go(`SELECT *\nFROM ${name};`)}>{name} <span>{rows.length}</span></button></li>
          ))}
        </ul>
      </aside>
      <div className="db-main">
        <div className="chips">
          {EXAMPLES.map(([name, query]) => <button key={name} type="button" onClick={() => go(query)}>{name}</button>)}
        </div>
        <label htmlFor="sql" className="sr-only">SQL query</label>
        <textarea
          id="sql" rows={5} value={sql} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          onChange={e => setSql(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault()
              go(sql)
            }
          }}
        />
        <div className="db-run">
          <button type="button" className="btn" onClick={() => go(sql)}><FiPlay aria-hidden="true" /> Run query</button>
          <p role="status">{result.error ? '' : `${result.rows.length} row${result.rows.length === 1 ? '' : 's'}`}</p>
        </div>
        {result.error ? (
          <p className="db-error" role="alert">{result.error}</p>
        ) : (
          <div className="db-result" tabIndex={0} role="region" aria-label="Query result">
            <table>
              <thead><tr>{result.columns.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
              <tbody>{result.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k} className={String(c).length < 12 ? 'is-short' : ''}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
