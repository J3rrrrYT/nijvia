import { randomBytes } from 'node:crypto'
import { Pool } from 'pg'
const conflict = () => {
  throw Object.assign(Error('Revision conflict'), { status: 409 })
}
const revision = () => randomBytes(20).toString('hex')
export const schema = `CREATE TABLE IF NOT EXISTS nijvia_progress(
 id CHAR(64) PRIMARY KEY,
 revision CHAR(40) NOT NULL,
 envelope BYTEA NOT NULL,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
)`
let pool
export function database(env) {
  if (!env.DATABASE_URL) throw Error('Database connection required')
  const url = new URL(env.DATABASE_URL)
  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    [...url.searchParams.keys()].some((k) => k.startsWith('ssl'))
  )
    throw Error('Use the database hostname and trusted TLS defaults')
  return (pool ??= new Pool({
    connectionString: env.DATABASE_URL,
    ssl: { rejectUnauthorized: true },
    max: 3,
    connectionTimeoutMillis: 7000,
  }))
}
export function postgres(db, crypto) {
  async function readId(id) {
    const { rows } = await db.query('SELECT revision,envelope FROM nijvia_progress WHERE id=$1', [id])
    if (!rows.length) return null
    const row = rows[0]
    return { revision: row.revision, progress: crypto.open(id, Buffer.from(row.envelope)) }
  }
  async function write(id, expected, p) {
    const values = [id, revision(), crypto.seal(id, p)]
    const statement =
      expected === null
        ? 'INSERT INTO nijvia_progress(id,revision,envelope) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING'
        : 'UPDATE nijvia_progress SET revision=$2,envelope=$3,updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND revision=$4'
    if (expected !== null) values.push(expected)
    const { rows } = await db.query(statement + ' RETURNING revision', values)
    if (!rows.length) conflict()
    return rows[0]
  }
  return {
    readId,
    insertId: (id, p) => write(id, null, p),
    read: (uid) => readId(crypto.id(uid)),
    compareAndSet: (uid, expected, p) => write(crypto.id(uid), expected, p),
    async remove(uid, expected) {
      const id = crypto.id(uid)
      if (expected === null) {
        if (await readId(id)) conflict()
      } else if (
        !(
          await db.query('DELETE FROM nijvia_progress WHERE id=$1 AND revision=$2 RETURNING id', [
            id,
            expected,
          ])
        ).rows.length
      )
        conflict()
      return { revision: null }
    },
    async healthCheck() {
      await db.query('SELECT revision FROM nijvia_progress LIMIT 0')
      return true
    },
  }
}
