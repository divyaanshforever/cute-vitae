import { test, expect } from 'vitest'
import { parseJob } from '../../src/resume/jobs'
import { blank, valid, type Draft } from '../../src/resume/model'
import { copyVersion } from '../../src/resume/versions'

test('headings, labels and bullet lists preserve source wording and stop at benefits', () => {
  const listing =
    'Job title: Frontend Developer\r\nCompany: Orbit\nLocation: Remote\nResponsibilities:\n• Build a portal.\nMinimum qualifications\n- React.js and TypeScript\n- React.js and TypeScript\nNice-to-have: Docker\nBenefits:\nFree Java classes'
  const { company, role, job } = parseJob(listing)
  expect([company, role]).toEqual(['Orbit', 'Frontend Developer'])
  expect(job).toEqual({
    location: 'Remote',
    description: listing,
    required: 'React.js and TypeScript',
    preferred: 'Docker',
    responsibilities: 'Build a portal.',
    skills: 'React, TypeScript, Docker',
  })
})
test('free text distinguishes preferences and required skills without matching substrings', () => {
  const { role, company, job } = parseJob(
    'Developer at Orbit\nBuild tools with JavaScript. C++ and C# are required. Node.js is a plus. GitHub is preferred.',
  )
  expect([role, company]).toEqual(['Developer', 'Orbit'])
  expect(job.skills).toBe('JavaScript, C++, C#, Node.js, GitHub')
  expect(job.required).toBe('C++ and C# are required.')
  expect(job.preferred).toBe('Node.js is a plus.\nGitHub is preferred.')
  expect(job.responsibilities).toBe('Build tools with JavaScript.')
  expect(parseJob('A friendly environment.').job.skills).toBe('')
})
test('listings stay outside the résumé and are excluded from copies', () => {
  const master: Draft = { schema: 2, id: 'a', doc: blank(), revision: 1, updated: 1 }
  const version = copyVersion(master, '', '', '')
  version.version!.job = parseJob('Skills: SQL').job
  expect(valid(version)).toBe(true)
  expect(copyVersion(version, '', '', '').version?.job).toBeUndefined()
  expect(version.doc.items).toEqual(master.doc.items)
  expect(
    valid({
      ...version,
      version: {
        ...version.version!,
        job: { ...version.version!.job!, skills: 123 as unknown as string },
      },
    }),
  ).toBe(false)
})
test('role mentions count and minimum experience does not become a company', () => {
  const first = parseJob('Requirements: at least 2 years of experience')
  expect(first.company).toBe('')
  expect(first.job.required).toBe('at least 2 years of experience')
  expect(
    parseJob('React Developer\nSalary: negotiable\nBuild web apps with TypeScript').job.skills,
  ).toBe('React, TypeScript')
})
