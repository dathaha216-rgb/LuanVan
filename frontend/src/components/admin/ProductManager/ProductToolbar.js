import { BiFilterAlt, BiDownload } from 'react-icons/bi'

import { TAB_LOC } from './constants'

const ProductToolbar = ({ tabDangChon, setTabDangChon, locDanhMuc, setLocDanhMuc, danhMucList, soLuong }) => {
  return (
    <div className="admin-panel__toolbar">
      <div className="admin-tabs" style={{ flexWrap: 'wrap', gap: 6 }}>
        {TAB_LOC.map(tab => (
          <button key={tab.key}
            className={'admin-tabs__btn' + (tabDangChon === tab.key ? ' admin-tabs__btn--active' : '')}
            onClick={() => setTabDangChon(tab.key)}>
            {tab.label}
          </button>
        ))}
        <select
          className="admin-tabs__btn"
          style={{ border: '1px solid #e0e0e0', borderRadius: 20, paddingInline: 12 }}
          value={locDanhMuc}
          onChange={e => setLocDanhMuc(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {danhMucList.map(dm => <option key={dm._id} value={dm._id}>{dm.ten_DM}</option>)}
        </select>
        <span className="admin-panel__count">{soLuong} sản phẩm</span>
      </div>
      <div className="admin-panel__tools">
        <button className="admin-icon-btn" title="Bộ lọc"><BiFilterAlt /></button>
        <button className="admin-icon-btn" title="Xuất"><BiDownload /></button>
      </div>
    </div>
  )
}

export default ProductToolbar
