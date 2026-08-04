const renderInline = (text, keyPrefix) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**')
      ? <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
      : <span key={`${keyPrefix}-${i}`}>{part}</span>
  )
}

const AIRichText = ({ text }) => {
  if (!text) return null

  const dong = text.split('\n')
  const khoi = []
  let dsBullet = []

  const dayBulletNeuCo = () => {
    if (dsBullet.length === 0) return
    khoi.push(
      <ul key={`ul-${khoi.length}`} className="ai-chat__bubble-list">
        {dsBullet.map((b, i) => <li key={i}>{renderInline(b, `li-${khoi.length}-${i}`)}</li>)}
      </ul>
    )
    dsBullet = []
  }

  dong.forEach((line, i) => {
    const trimmed = line.trim()
    if (/^[*-]\s+/.test(trimmed)) {
      dsBullet.push(trimmed.replace(/^[*-]\s+/, ''))
      return
    }
    dayBulletNeuCo()
    if (trimmed === '') {
      khoi.push(<div key={`sp-${i}`} style={{ height: 8 }} />)
    } else {
      khoi.push(<p key={`p-${i}`} style={{ margin: 0 }}>{renderInline(line, `p-${i}`)}</p>)
    }
  })
  dayBulletNeuCo()

  return <div>{khoi}</div>
}

export default AIRichText