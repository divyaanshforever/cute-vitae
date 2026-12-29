// The homepage is prerendered without React hydration. Delegate clicks so both
// static logos and the dynamically mounted Studio switch use the same handler.
const key = 'cute-vitae-v2-theme'
const root = document.documentElement
document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element) || !event.target.closest('.themeToggle')) return
  const dark = root.toggleAttribute('data-dark')
  try {
    localStorage.setItem(key, dark ? 'dark' : 'light')
  } catch {
    // The current tab can still switch themes when storage is unavailable.
  }
})
window.addEventListener('storage', (event) => {
  if (event.key === key || event.key === null)
    root.toggleAttribute('data-dark', event.newValue === 'dark')
})
