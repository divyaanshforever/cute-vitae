export function Brand() {
  return (
    <div className="brand">
      <button type="button" className="themeToggle">
        <img className="sunLogo" src="/favicon.svg" alt="" />
        <img className="moonLogo" src="/moon.svg" alt="" />
        <span className="themeHint">
          <span className="sunLogo">Switch to dark mode</span>
          <span className="moonLogo">Switch to light mode</span>
        </span>
      </button>
      <a href="/" aria-label="Cute Vitae home">
        cute vitae
      </a>
    </div>
  )
}
