import { openDB } from 'idb'
import { valid, type Draft } from '../resume/model'
const connect = () =>
  openDB('cute-vitae-v2', 1, {
    upgrade(db) {
      db.createObjectStore('drafts', { keyPath: 'id' })
    },
  })
export async function list() {
  const db = await connect()
  try {
    const records: Draft[] = await db.getAll('drafts')
    return {
      drafts: records.filter(valid).sort((a, b) => b.updated - a.updated),
      invalid: records.some((r) => !valid(r)),
    }
  } finally {
    db.close()
  }
}
export class Conflict extends Error {}
export async function save(d: Draft) {
  const db = await connect()
  try {
    const tx = db.transaction('drafts', 'readwrite')
    const existing = await tx.store.get(d.id)
    if ((existing?.revision ?? 0) !== d.revision || (existing && !valid(existing))) throw new Conflict()
    const next = { ...d, updated: Date.now(), revision: d.revision + 1 }
    await tx.store.put(next)
    await tx.done
    return next
  } finally {
    db.close()
  }
}
export async function remove(draft: Draft) {
  const db = await connect()
  try {
    const tx = db.transaction('drafts', 'readwrite')
    const current = await tx.store.get(draft.id)
    if (current?.revision !== draft.revision) throw new Conflict()
    await tx.store.delete(draft.id)
    await tx.done
  } finally {
    db.close()
  }
}
