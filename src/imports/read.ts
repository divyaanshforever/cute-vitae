import { parseDates } from '../resume/dates'
import { choice, destination } from '../resume/validation'
import { entry, blank, fields, kinds, type Kind } from '../resume/model'
export function parse(text: string) {
  const doc = blank()
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const headings = new Map<string, Kind>(
    kinds.filter((k) => k !== 'GitHub activity').map((k) => [k.toLowerCase(), k]),
  )
  for (const [alias, kind] of Object.entries({
    'work experience': 'Experience',
    'professional experience': 'Experience',
    'work history': 'Experience',
    employment: 'Experience',
    work: 'Experience',
    'professional summary': 'Summary',
    'about me': 'Summary',
    'technical skills': 'Skills',
    honors: 'Awards',
    contact: 'Profile',
  } as const))
    headings.set(alias, kind)
  let row = doc.items[0]
  for (const line of lines) {
    const kind = headings.get(line.toLowerCase().replace(/:$/, ''))
    if (kind) {
      row = kind === 'Profile' ? doc.items[0] : entry(kind)
      if (kind !== 'Profile') doc.items.push(row)
      continue
    }
    const v = row.values
    const [first, second] = fields[row.kind]
    let key: string = first
    if (!v.Dates && fields[row.kind].some((field) => field === 'Dates') && parseDates(line))
      key = 'Dates'
    else if (row.kind === 'Experience' && choice('Employment type', line) && !v['Employment type'])
      key = 'Employment type'
    else if (row.kind === 'Profile') {
      key = /^\S+@\S+\.\S+$/.test(line)
        ? 'Email'
        : /^\+?[\d() .-]{7,}$/.test(line)
          ? 'Phone'
          : /^(?:https?:\/\/)?(?:www\.)?github\.com\//i.test(line)
            ? 'GitHub'
            : /^(?:https?:\/\/)?(?:www\.|[a-z]{2}\.)?linkedin\.com\//i.test(line)
              ? 'LinkedIn'
              : /^https?:\/\//i.test(line)
                ? 'Website'
                : !v[first]
                  ? first
                  : !v['Professional title']
                    ? 'Professional title'
                    : 'Location'
    } else if (row.kind === 'Skills' || row.kind === 'Summary') key = row.kind
    else if (row.kind === 'Projects' && v[first])
      key = !v.Link && destination('Link', line) ? 'Link' : 'Details'
    else if (row.kind === 'Certifications' && !v.Link && destination('Link', line)) key = 'Link'
    else if (v[first])
      key =
        second && !v[second]
          ? second
          : (fields[row.kind].find((x) => x === 'Details' || x === 'Highlights') ?? second ?? first)
    v[key] = v[key] ? v[key] + '\n' + line : line
  }
  doc.name = doc.items[0].values['Full name']?.slice(0, 65) || 'Imported résumé'
  return doc
}
export async function read(file: File) {
  if (!file.size || file.size > 8 * 1024 * 1024) throw Error('Choose a non-empty file up to 8 MB.')
  const missing: number[] = []
  let text = ''
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await import('pdfjs-dist')
    pdf.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
    const task = pdf.getDocument({ data: await file.arrayBuffer() })
    try {
      const doc = await task.promise
      if (doc.numPages > 50) throw Error('Choose a PDF with 50 pages or fewer.')
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n)
        const content = await page.getTextContent()
        let str = ''
        for (const item of content.items) if ('str' in item) str += item.str + (item.hasEOL ? '\n' : ' ')
        if (!str.trim()) missing.push(n)
        text += str.trim() + '\n'
      }
    } finally {
      await task.destroy()
    }
  } else if (/\.docx$/i.test(file.name)) {
    const mammoth = await import('mammoth/mammoth.browser.min.js')
    text = (await mammoth.default.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value
  } else if (/\.txt$/i.test(file.name)) {
    text = await file.text()
    if (text.includes('\0')) throw Error('Choose a UTF-8 text file.')
  } else throw Error('Choose a PDF, DOCX or TXT file.')
  if (text.length > 100000) throw Error('Choose a shorter document (under 100,000 characters).')
  return { text: text.trim(), missing }
}
