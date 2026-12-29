// Rules of the "On call" game, kept free of React so they can be tested alone.

export const SHIFT = 30
export const GOAL = 8 // alerts to fix to pass the shift
export const NAMES = ['Payments', 'Accounts', 'Orders', 'Reports']

export const TOOLS = [
  { id: 'index', label: 'Add index', fixes: 'Slow queries', alerts: ['Full table scan, 48 s query', 'Search reads every row'] },
  { id: 'kill', label: 'End session', fixes: 'Locks and blocking', alerts: ['One session blocks 31 others', 'Forgotten session holds a lock'] },
  { id: 'storage', label: 'Add storage', fixes: 'Full disks', alerts: ['Disk 98% full', 'No space left for log files'] },
  { id: 'sync', label: 'Resync replica', fixes: 'Replication faults', alerts: ['Replica 900 rows behind', 'Replication stopped on conflict'] },
  { id: 'restore', label: 'Restore backup', fixes: 'Lost or damaged data', alerts: ['Table dropped by mistake', 'Data file is corrupted'] },
]

const REBOOT = 5 // seconds a failed database stays down
const NOTE = 0.9 // seconds that "Fixed" or "Wrong fix" stays up

const clamp = (n, low, high) => Math.min(high, Math.max(low, n))

export function createGame() {
  return {
    time: 0,
    over: false,
    nextAlert: 0.6,
    points: 0,
    fixed: 0,
    wrong: 0,
    outages: 0,
    downtime: 0,
    dbs: NAMES.map(name => ({ name, health: 100, alert: null, down: 0, note: null })),
  }
}

/** Move the game on by dt seconds. */
export function step(game, dt, random = Math.random) {
  if (game.over) return
  game.time = Math.min(SHIFT, game.time + dt)
  const pressure = game.time / SHIFT // 0 at the start of the shift, 1 at the end

  for (const db of game.dbs) {
    if (db.note && (db.note.left -= dt) <= 0) db.note = null
    if (db.down > 0) {
      game.downtime += Math.min(dt, db.down)
      db.down -= dt
      if (db.down <= 0) Object.assign(db, { down: 0, health: 70 })
    } else if (db.alert) {
      db.health -= dt * (11 + 7 * pressure)
      if (db.health <= 0) {
        Object.assign(db, { health: 0, alert: null, down: REBOOT, note: null })
        game.outages += 1
      }
    } else {
      db.health = clamp(db.health + dt * 3, 0, 100)
    }
  }

  if (game.time >= game.nextAlert) {
    const quiet = game.dbs.filter(db => !db.alert && !db.down && !db.note)
    if (quiet.length) {
      const db = quiet[Math.floor(random() * quiet.length)]
      const tool = TOOLS[Math.floor(random() * TOOLS.length)]
      db.alert = { tool: tool.id, text: tool.alerts[Math.floor(random() * tool.alerts.length)] }
      game.nextAlert = game.time + 2.6 - 1.5 * pressure
    }
  }
  if (game.time >= SHIFT) game.over = true
}

/** Use a tool on a database. Returns what happened, or null if there was nothing to fix. */
export function applyTool(game, index, toolId) {
  const db = game.dbs[index]
  if (game.over || db.down || !db.alert) return null
  if (db.alert.tool === toolId) {
    game.points += 10 + Math.round(db.health / 10)
    game.fixed += 1
    Object.assign(db, { alert: null, health: clamp(db.health + 25, 0, 100), note: { kind: 'fixed', left: NOTE } })
    return 'fixed'
  }
  game.wrong += 1
  game.points = Math.max(0, game.points - 5)
  db.health = Math.max(1, db.health - 15)
  db.note = { kind: 'wrong', left: NOTE }
  return 'wrong'
}

export function uptime(game) {
  if (!game.time) return 100
  // Round down so that any outage at all shows as less than 100%.
  return Math.floor((1 - game.downtime / (game.time * NAMES.length)) * 1000) / 10
}

export function verdict(game) {
  if (!game.fixed) return 'The pager rang all night'
  if (game.fixed < GOAL) return 'Good thing there are backups'
  return uptime(game) === 100 ? 'Nobody noticed a thing' : 'A solid shift'
}
