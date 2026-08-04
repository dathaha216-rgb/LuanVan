import { TAB_LOC } from './constants'

const AIToolbar = ({ tabDangChon, setTabDangChon, soLuong }) => {
  return (
    <div className="admin-panel__toolbar">
      <div className="admin-tabs">
        {TAB_LOC.map((tab) => (
          <button
            key={tab.key}
            className={'admin-tabs__btn' + (tabDangChon === tab.key ? ' admin-tabs__btn--active' : '')}
            onClick={() => setTabDangChon(tab.key)}
          >
            {tab.label}
          </button>
        ))}
        <span className="admin-panel__count">{soLuong} cuộc trò chuyện</span>
      </div>
    </div>
  )
}

export default AIToolbar