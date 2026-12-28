import { useRef } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, LockKeyhole } from 'lucide-react'
import { sections, moveSection, type Resume } from '../resume/model'

export function SectionOrder({ doc, edit }: { doc: Resume; edit: (doc: Resume) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const groups = sections(doc)
  return (
    <>
      <button
        className="reorder"
        aria-label="Reorder sections"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <ArrowUpDown /> Reorder
      </button>
      <dialog className="sectionOrder" ref={dialog} aria-labelledby="orderTitle">
        <h2 id="orderTitle">Reorder sections</h2>
        <p>
          {groups.length < 3
            ? 'Add at least two sections below Profile to change their order.'
            : 'Move a section with all its entries. Profile stays at the top.'}
        </p>
        <ol aria-live="polite">
          {groups.map(([row], i) => {
            const label = row.kind === 'Custom' ? row.values['Section name'] || 'Custom' : row.kind
            return (
              <li key={row.id}>
                <span>
                  {label}
                  {groups[i].length > 1 && ' (' + groups[i].length + ')'}
                </span>
                {i === 0 ? (
                  <LockKeyhole aria-label="Fixed position" />
                ) : (
                  <>
                    <button
                      aria-label={'Move ' + label + ' up'}
                      disabled={i === 1}
                      onClick={() => edit(moveSection(doc, row.id, -1))}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      aria-label={'Move ' + label + ' down'}
                      disabled={i === groups.length - 1}
                      onClick={() => edit(moveSection(doc, row.id, 1))}
                    >
                      <ArrowDown />
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ol>
        <button className="primary" onClick={() => dialog.current?.close()}>
          Done
        </button>
      </dialog>
    </>
  )
}
