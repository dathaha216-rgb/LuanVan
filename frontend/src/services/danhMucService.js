import API from './api'


export const danhMucService = {

  layDanhSach: (params) => API.get('/danh-muc', { params: { tat_ca: true, ...params } }),
 

  layTatCaDropdown: () => API.get('/danh-muc/tat-ca'),
 

  layPublic: () => API.get('/danh-muc'),
 
  layTheoId: (id) => API.get(`/danh-muc/${id}`),
 
  them: (formData) => API.post('/danh-muc', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  capNhat: (id, formData) => API.put(`/danh-muc/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  xoa: (id) => API.delete(`/danh-muc/${id}`),
}

export const laySoLuongSPTheoDanhMuc = async () => {
  const { data } = await API.get('/san-pham', { params: { limit: 9999 } })
  const danhSachSP = data?.data || []

  const dem = {}
  danhSachSP.forEach((sp) => {
    const maDM = sp.ma_DM?._id || sp.ma_DM
    if (!maDM) return
    dem[maDM] = (dem[maDM] || 0) + 1
  })
  return dem
}

export default danhMucService