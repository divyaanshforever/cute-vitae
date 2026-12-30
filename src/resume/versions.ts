import { fields, type Draft, type Resume } from './model'

export function copyVersion(source: Draft, name: string, company: string, role: string): Draft {
  const doc = structuredClone(source.doc)
  // Avoid addressing a new application to a previous employer.
  delete doc.letter
  doc.name =
    name.trim() ||
    [role.trim(), company.trim()].filter(Boolean).join(' · ') ||
    (source.doc.name || 'Untitled résumé') + ' copy'
  return {
    id: crypto.randomUUID(),
    schema: 2,
    revision: 1,
    updated: Date.now(),
    doc,
    version: {
      masterId: source.version?.masterId ?? source.id,
      company: company.trim(),
      role: role.trim(),
    },
  }
}

export function differences(base: Resume, copy: Resume) {
  const changes: { label: string; before: string; after: string }[] = []
  function compare(label: string, before = '', after = '') {
    if (before !== after) changes.push({ label, before, after })
  }
  compare('Template', base.template, copy.template)
  compare('Typeface', base.font ?? 'Default', copy.font ?? 'Default')
  compare('Text size', base.size ?? 'Standard', copy.size ?? 'Standard')
  const photoLabel = (doc: Resume) =>
    !doc.photo ? 'Off' : doc.photo === 'blank' ? 'Blank space' : 'Uploaded photo'
  if (base.photo !== copy.photo)
    compare(
      'Passport photo',
      photoLabel(base),
      photoLabel(copy) === photoLabel(base) ? 'Replaced photo' : photoLabel(copy),
    )
  compare('Accent', base.color, copy.color)
  compare('Spacing', base.compact ? 'Compact' : 'Regular', copy.compact ? 'Compact' : 'Regular')
  const left = new Map(base.items.map((i) => [i.id, i]))
  const right = new Map(copy.items.map((i) => [i.id, i]))
  const shared = base.items.filter((i) => right.has(i.id))
  const ordered = copy.items.filter((i) => left.has(i.id))
  for (const [index, item] of shared.entries()) {
    const position = ordered.findIndex((i) => i.id === item.id)
    if (index !== position)
      compare(
        item.kind + ' · Order',
        String(base.items.indexOf(item) + 1),
        String(copy.items.indexOf(ordered[position]) + 1),
      )
  }
  for (const row of [...base.items, ...copy.items.filter((i) => !left.has(i.id))]) {
    const a = left.get(row.id),
      b = right.get(row.id)
    if (row.kind === 'GitHub activity') {
      const summary = (item: typeof a) => {
        const data = item?.activity
        if (!data) return item ? 'Not loaded' : ''
        return [
          '@' + data.login,
          data.start,
          data.counts.length + ' days',
          data.counts.reduce((sum, count) => sum + count, 0) + ' contributions',
          data.palette,
          data.include ? 'Included' : 'Studio only',
          data.days ? 'Active days' : '',
          data.total ? 'Total' : '',
          data.streak ? 'Streak' : '',
          data.link ? 'Link' : '',
        ]
          .filter(Boolean)
          .join(' · ')
      }
      compare(row.kind, summary(a), summary(b))
      continue
    }
    const title = (b ?? a)?.values[fields[row.kind][0]]
    const label =
      row.kind + (title && !['Profile', 'Skills', 'Summary'].includes(row.kind) ? ' · ' + title : '')
    if (!a || !b) {
      const content =
        fields[row.kind]
          .map((key) => row.values[key])
          .filter(Boolean)
          .join(' · ') || 'Empty entry'
      compare(row.kind + (a ? ' removed' : ' added'), a ? content : '', b ? content : '')
    } else
      for (const key of fields[row.kind])
        compare(key === label ? label : label + ' · ' + key, a.values[key], b.values[key])
  }
  return changes
}
