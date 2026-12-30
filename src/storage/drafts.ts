import type { Job } from '../resume/jobs'
import { copyVersion } from '../resume/versions'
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
    const drafts = records.filter(valid).sort((a, b) => b.updated - a.updated)
    // Keep the copy editable as a standalone draft if its master is unreadable.
    const roots = new Set(drafts.filter((d) => !d.version).map((d) => d.id))
    return {
      drafts: drafts.map((d) =>
        d.version && !roots.has(d.version.masterId) ? { ...d, version: undefined } : d,
      ),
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
export class HasVersions extends Error {}
export async function createVersion(
  source: Draft,
  name: string,
  company: string,
  role: string,
  job?: Job,
) {
  const db = await connect()
  try {
    const tx = db.transaction('drafts', 'readwrite')
    const current = await tx.store.get(source.id)
    if (!valid(current) || current.revision !== source.revision) throw new Conflict()
    const copy = copyVersion(current, name, company, role)
    if (current.version) {
      const master = await tx.store.get(current.version.masterId)
      if (!valid(master) || master.version) {
        if (source.version) throw new Conflict()
        current.version = undefined
        await tx.store.put({ ...current, revision: current.revision + 1 })
        copy.version!.masterId = current.id
      }
    }
    if (job && copy.version) copy.version.job = job
    await tx.store.add(copy)
    await tx.done
    return copy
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
    if (!current.version && (await tx.store.getAll()).some((row) => row?.version?.masterId === draft.id))
      throw new HasVersions()
    await tx.store.delete(draft.id)
    await tx.done
  } finally {
    db.close()
  }
}
