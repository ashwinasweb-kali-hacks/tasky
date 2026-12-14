import { describe, expect, test } from 'bun:test'

import { parseQuickAdd } from './quickAdd'

describe('parseQuickAdd', () => {
  test('a plain title goes through untouched', () => {
    expect(parseQuickAdd('Buy milk')).toEqual({ title: 'Buy milk', tags: [], priority: null })
  })

  test('#tag is taken out of the title and returned', () => {
    const out = parseQuickAdd('Buy milk #errands')
    expect(out.title).toBe('Buy milk')
    expect(out.tags).toEqual(['errands'])
  })

  test('a tag keeps the case it was typed in', () => {
    expect(parseQuickAdd('Pay rent #Home').tags).toEqual(['Home'])
  })

  test('the same tag twice is returned once', () => {
    expect(parseQuickAdd('#home milk #Home').tags).toEqual(['home'])
  })

  test('!high sets priority 3', () => {
    expect(parseQuickAdd('Ship it !high').priority).toBe(3)
  })

  test('!!! sets priority 3', () => {
    const out = parseQuickAdd('Ship it !!!')
    expect(out.priority).toBe(3)
    expect(out.title).toBe('Ship it')
  })

  test('!! sets priority 2', () => {
    expect(parseQuickAdd('Ship it !!').priority).toBe(2)
  })

  test('!low sets priority 1', () => {
    expect(parseQuickAdd('Water plants !low').priority).toBe(1)
  })

  test('the last priority in the line wins', () => {
    expect(parseQuickAdd('Ship it !low !high').priority).toBe(3)
  })

  test('a word that only looks like a priority stays in the title', () => {
    const out = parseQuickAdd('Email !urgent')
    expect(out.title).toBe('Email !urgent')
    expect(out.priority).toBeNull()
  })

  test('a full stop after a tag does not break the tag', () => {
    // People type sentences: "Buy milk #errands." — the dot is not part of the tag.
    const out = parseQuickAdd('Buy milk #errands.')
    expect(out.tags).toEqual(['errands'])
    expect(out.title).toBe('Buy milk')
  })

  test('a comma after a priority does not break it', () => {
    expect(parseQuickAdd('Call the bank, !high, before noon').priority).toBe(3)
  })

  test('empty input gives an empty title', () => {
    expect(parseQuickAdd('   ')).toEqual({ title: '', tags: [], priority: null })
  })

  test('tags and priorities can come in any order', () => {
    const out = parseQuickAdd('!med Call the bank #money')
    expect(out).toEqual({ title: 'Call the bank', tags: ['money'], priority: 2 })
  })
})
