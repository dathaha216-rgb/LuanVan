import API from './api'


export const hoSoSucKhoeService = {
  layCuaToi: ()     => API.get('/ho-so-suc-khoe'),
  capNhat:   (data) => API.put('/ho-so-suc-khoe', data),
  xoa:       ()     => API.delete('/ho-so-suc-khoe'),
}

export default hoSoSucKhoeService
