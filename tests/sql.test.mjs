import test from 'node:test'
import assert from 'node:assert/strict'
import init from '../dist/sql-wasm.js'
import { sql } from '../src/lessons/sql.mjs'
import { runSQL } from '../src/sql.mjs'
const SQL = await init()
assert.equal(sql.length, 80)
for (const lesson of sql)
  test(lesson.title, () => {
    assert.ok(runSQL(SQL, lesson, lesson.example, false).columns.length)
    assert.ok(runSQL(SQL, lesson, lesson.solution, true).pass)
    assert.ok(
      runSQL(
        SQL,
        lesson,
        '-- alternate\n' + lesson.solution.replace(/SELECT/g, 'select').replace(/FROM/g, 'from'),
        true,
      ).pass,
    )
    assert.ok(!runSQL(SQL, lesson, 'SELECT 0 FROM cargo', true).pass)
  })
test('equivalent filter, hardcoded output and writes', () => {
  assert.ok(runSQL(SQL, sql[16], 'select * from cargo where not coins < 80', true).pass)
  assert.ok(!runSQL(SQL, sql[29], 'SELECT 325 FROM cargo LIMIT 1', true).pass)
  assert.throws(() => runSQL(SQL, sql[4], 'delete from cargo', true))
})
