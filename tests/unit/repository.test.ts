import { test, expect, vi } from 'vitest'
import { loadRepository, repositoryPath } from '../../src/imports/repository'

test('only a GitHub repository path is extracted from a pasted URL', () => {
  expect(repositoryPath(' https://github.com/robin/route-map.git/?tab=readme#intro ')).toBe(
    'robin/route-map',
  )
  expect(repositoryPath('github.com/demo/.github')).toBe('demo/.github')
  for (const url of [
    'https://github.com/demo',
    'github.com/demo/..',
    'https://github.com.evil.example/demo/project',
    'https://token@github.com/demo/project',
    'github.com/demo/project/issues',
    'github.com/demo/%20',
  ])
    expect(repositoryPath(url)).toBeUndefined()
})
test('repository import uses plain README text and ranked languages without inventing work dates', async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        full_name: 'robin/route-map',
        private: false,
        description: null,
        created_at: '2024-06-02T00:00:00Z',
        pushed_at: '2022-01-05T00:00:00Z',
      }),
    )
    .mockResolvedValueOnce(Response.json({ CSS: 12, TypeScript: 420 }))
    .mockResolvedValueOnce(
      new Response(
        '# Route Map\n\n![badge](https://example.org)\n\nA [map](https://example.org) of accessible **campus** routes.\n\n## Installation\n\nnpm install',
      ),
    )
  vi.stubGlobal('fetch', fetcher)
  try {
    const result = await loadRepository(
      'https://github.com/robin/route-map?ref=abc',
      new AbortController().signal,
    )
    expect(result).toEqual({
      'Project name': 'Route Map',
      Link: 'https://github.com/robin/route-map',
      Details: 'A map of accessible campus routes.\nLanguages: TypeScript, CSS',
    })
    expect(fetcher.mock.calls[0][0]).toBe('https://api.github.com/repos/robin/route-map')
  } finally {
    vi.unstubAllGlobals()
  }
})
