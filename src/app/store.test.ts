import { describe, expect, test } from 'bun:test'

import { addDays, todayKey } from '../lib/dates'
import { newTask, reducer, seedState, type State, type Task } from './store'

const seed = (): State => ({
  ...seedState(),
  tasks: [
    newTask('buy milk', { notes: 'semi', order: 1 }),
    newTask('ship Tasky', { done: true, order: 2 }),
  ],
})

describe('reducer', () => {
  test('starts with the seed tasks and the first scene', () => {
    const s = seedState()
    expect(s.tasks.length).toBeGreaterThan(0)
    expect(s.lists).toEqual([])
    expect(s.tags).toEqual([])
  })

  test('add appends without mutating the previous state', () => {
    const before = seed()
    const snapshot = structuredClone(before)
    const task = newTask('write tests')
    const next = reducer(before, { type: 'add', task })
    expect(next.tasks).toHaveLength(before.tasks.length + 1)
    expect(next.tasks.at(-1)!.id).toBe(task.id)
    expect(before).toEqual(snapshot)
  })

  test('ids from newTask are unique in sequence', () => {
    const ids = [newTask('one'), newTask('two'), newTask('three')].map((t) => t.id)
    expect(new Set(ids).size).toBe(3)
  })

  test('add refuses a blank title', () => {
    const before = seed()
    const next = reducer(before, { type: 'add', task: newTask('   ') })
    expect(next.tasks).toHaveLength(before.tasks.length)
  })

  test('newTask trims the title', () => {
    expect(newTask('  padded  ').title).toBe('padded')
  })

  test('add caps a long title even when the caller skips newTask', () => {
    const before = seed()
    const raw = { ...newTask('short'), title: 'x'.repeat(5000) }
    const next = reducer(before, { type: 'add', task: raw })
    expect(next.tasks.at(-1)!.title).toHaveLength(200)
  })

  test('a capped title survives add then update', () => {
    // The app reaches the cap twice: once through add, once through an edit.
    const long = 'z'.repeat(250)
    const added = reducer(seed(), { type: 'add', task: newTask(long) })
    const id = added.tasks.at(-1)!.id
    const updated = reducer(added, { type: 'update', id, patch: { title: long } })
    expect(added.tasks.at(-1)!.title).toHaveLength(200)
    expect(updated.tasks.at(-1)!.title).toBe(added.tasks.at(-1)!.title)
  })

  test('the cap does not split an emoji', () => {
    const before = seed()
    const raw = { ...newTask('short'), title: '🌱'.repeat(250) }
    const next = reducer(before, { type: 'add', task: raw })
    // 200 whole emoji = 400 UTF-16 code units. A split pair would be 401.
    expect(next.tasks.at(-1)!.title.length).toBe(400)
    expect(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(next.tasks.at(-1)!.title)).toBe(false)
  })

  test('update changes one task and leaves the rest alone', () => {
    const before = seed()
    const id = before.tasks[0].id
    const next = reducer(before, { type: 'update', id, patch: { title: 'buy oat milk' } })
    expect(next.tasks[0].title).toBe('buy oat milk')
    expect(next.tasks[1]).toBe(before.tasks[1])
  })

  test('update ignores a blank title', () => {
    const before = seed()
    const id = before.tasks[0].id
    const next = reducer(before, { type: 'update', id, patch: { title: '   ' } })
    expect(next.tasks.find((t) => t.id === id)!.title).toBe('buy milk')
  })

  test('update trims a padded title', () => {
    const before = seed()
    const id = before.tasks[0].id
    const next = reducer(before, { type: 'update', id, patch: { title: '  padded  ' } })
    expect(next.tasks.find((t) => t.id === id)!.title).toBe('padded')
  })

  test('toggle marks done and stamps completedAt', () => {
    const before = seed()
    const id = before.tasks[0].id
    const next = reducer(before, { type: 'toggle', id })
    const task = next.tasks.find((t) => t.id === id)!
    expect(task.done).toBe(true)
    expect(typeof task.completedAt).toBe('number')
  })

  test('toggle with an unknown id returns the same state', () => {
    const before = seed()
    expect(reducer(before, { type: 'toggle', id: 'zzz' })).toBe(before)
  })

  test('a repeating task spawns the next occurrence when completed', () => {
    const before = seed()
    const task = newTask('water the plants', { due: todayKey(), repeat: { every: 1, unit: 'day' } })
    const next = reducer({ ...before, tasks: [...before.tasks, task] }, { type: 'toggle', id: task.id })
    const done = next.tasks.find((t) => t.id === task.id)!
    expect(done.done).toBe(true)
    const spawned = next.tasks.find((t) => t.id === done.nextId)!
    expect(spawned.done).toBe(false)
    expect(spawned.due).toBe(addDays(todayKey(), 1))
    expect(spawned.repeat).toEqual({ every: 1, unit: 'day' })
  })

  test('un-completing takes back the untouched spawned occurrence', () => {
    const before = seed()
    const task = newTask('water the plants', { due: todayKey(), repeat: { every: 1, unit: 'day' } })
    const once = reducer({ ...before, tasks: [...before.tasks, task] }, { type: 'toggle', id: task.id })
    const twice = reducer(once, { type: 'toggle', id: task.id })
    expect(twice.tasks.some((t) => t.id === task.id && !t.done)).toBe(true)
    expect(twice.tasks).toHaveLength(once.tasks.length - 1)
  })

  test('remove drops only the target', () => {
    const before = seed()
    const next = reducer(before, { type: 'remove', id: before.tasks[0].id })
    expect(next.tasks).toHaveLength(before.tasks.length - 1)
    expect(next.tasks.some((t) => t.id === before.tasks[0].id)).toBe(false)
  })

  test('restore skips ids that are already there', () => {
    const before = seed()
    const extra = newTask('extra') as Task
    const once = reducer(before, { type: 'restore', tasks: [before.tasks[0], extra] })
    expect(once.tasks).toHaveLength(before.tasks.length + 1)
  })

  test('removeList sends its tasks back to the inbox', () => {
    const list = { id: 'l1', name: 'Home', tone: 'teal' as const, icon: 'list' as const }
    const before: State = { ...seed(), lists: [list], tasks: [newTask('fix the sink', { listId: 'l1' })] }
    const next = reducer(before, { type: 'removeList', id: 'l1' })
    expect(next.lists).toHaveLength(0)
    expect(next.tasks[0].listId).toBeNull()
  })

  test('removeTag strips the tag from tasks too', () => {
    const tag = { id: 't1', name: 'home', tone: 'rose' as const }
    const before: State = { ...seed(), tags: [tag], tasks: [newTask('fix the sink', { tags: ['t1'] })] }
    const next = reducer(before, { type: 'removeTag', id: 't1' })
    expect(next.tags).toHaveLength(0)
    expect(next.tasks[0].tags).toEqual([])
  })

  test('an unknown action returns the same state reference', () => {
    const before = seed()
    expect(reducer(before, { type: 'NOPE' } as never)).toBe(before)
  })
})


test('remove with an unknown id leaves tasks untouched', () => {
  const before = seed()
  const next = reducer(before, { type: 'remove', id: 'no-such-id' })
  expect(next.tasks).toBe(before.tasks)
})