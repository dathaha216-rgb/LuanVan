import { BiDownload } from 'react-icons/bi'

import { TAB_LOC } from './constants'

const OrderToolbar = ({
  tabDangChon, setTabDangChon,
  ngayLoc, setNgayLoc,
  soLuong, onXuatBaoCao,
}) => {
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
        <span className="admin-panel__count">{soLuong} đơn hàng</span>
      </div>

      <div className="admin-panel__tools d-flex align-items-center gap-2">
        <input
          type="date"
          className="form-control form-control-sm"
          style={{ width: 160 }}
          value={ngayLoc}
          onChange={(e) => setNgayLoc(e.target.value)}
        />
        {ngayLoc && (
          <button className="admin-icon-btn" title="Bỏ lọc ngày" onClick={() => setNgayLoc('')}>×</button>
        )}
        <button className="admin-icon-btn" title="Xuất báo cáo" onClick={onXuatBaoCao}><BiDownload /></button>
      </div>
    </div>
  )
}

export default OrderToolbar
