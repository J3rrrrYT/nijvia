import test from 'node:test'
import assert from 'node:assert/strict'
import { python } from '../src/lessons/python.mjs'
import { pythonRuntime } from '../src/python.mjs'
const rt = await pythonRuntime()
assert.equal(python.length, 80)
for (const lesson of python)
  test(lesson.title, () => {
    const example = rt.run(lesson, lesson.example, false)
    assert.ok(example.log.length && example.trace.length)
    const correct = rt.run(lesson, lesson.solution, true)
    assert.ok(correct.pass)
    assert.ok(rt.run(lesson, '# alternate\n' + lesson.solution.replaceAll('"', "'") + '\n', true).pass)
    assert.ok(!rt.run(lesson, 'print(-999)', true).pass)
    assert.ok(!rt.run(lesson, 'print(' + JSON.stringify(correct.log) + ')', true).pass)
  })
test('different expressions and invalid input', () => {
  assert.ok(rt.run(python[11], 'print(3+12*data)', true).pass)
  assert.throws(() => rt.run(python[0], 'print(', true))
})
