import { TAB_LOC, SAO_LOC } from './constants'

const DanhGiaToolbar = ({ tabDangChon, setTabDangChon, saoLoc, setSaoLoc, soLuong }) => {
  return (
    <div className="admin-panel__toolbar">
      <div className="admin-tabs" style={{ flexWrap: 'wrap', gap: 6 }}>
        {TAB_LOC.map((tab) => (
          <button
            key={tab.key}
            className={'admin-tabs__btn' + (tabDangChon === tab.key ? ' admin-tabs__btn--active' : '')}
            onClick={() => setTabDangChon(tab.key)}
          >
            {tab.label}
          </button>
        ))}
        <select
          className="admin-tabs__btn"
          style={{ border: '1px solid var(--color-border)', borderRadius: 20, paddingInline: 12 }}
          value={saoLoc}
          onChange={(e) => setSaoLoc(e.target.value)}
        >
          {SAO_LOC.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <span className="admin-panel__count">{soLuong} đánh giá</span>
      </div>
    </div>
  )
}

export default DanhGiaToolbar
