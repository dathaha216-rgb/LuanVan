const AuthSidePanel = ({ headline, subtext }) => {
  return (
    <div className="auth-side-panel d-none d-lg-flex col-lg-6 p-0">
      <span className="fruit-emoji-float fruit-1">🥑</span>
      <span className="fruit-emoji-float fruit-2">🍊</span>
      <span className="fruit-emoji-float fruit-3">🍉</span>
      <span className="fruit-emoji-float fruit-4">🍇</span>
      <span className="fruit-emoji-float fruit-5">🍓</span>

      <div className="side-content">
        <div className="brand-mark">
          <i className="bi bi-apple"></i> FRUITSHOP
        </div>

        <div>
          <h2 className="side-headline">{headline}</h2>
          <p className="side-sub">{subtext}</p>
        </div>
      </div>
    </div>
  )
}

export default AuthSidePanel
