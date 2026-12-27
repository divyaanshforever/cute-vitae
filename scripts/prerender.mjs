import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Home } from '../tmp/ssr/Home.js'

// Generate both public paths for static hosts without a catch-all redirect.
const shell = await readFile('dist/index.html', 'utf8')
await mkdir('dist/builder', { recursive: true })
await writeFile('dist/builder/index.html', shell)
const landing = renderToStaticMarkup(createElement(Home))
await writeFile(
  'dist/index.html',
  shell.replace('<div id="root"></div>', () => '<div id="root">' + landing + '</div>'),
)
