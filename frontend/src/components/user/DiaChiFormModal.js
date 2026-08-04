import { useEffect, useState } from 'react'
import { Modal, Form, Row, Col, Button, Spinner } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import axios from 'axios'
import toast from 'react-hot-toast'

import { nguoiDungService } from '../../services/nguoiDungService'

const VN_API = axios.create({ baseURL: 'https://provinces.open-api.vn/api/v2' })

const schema = yup.object({
  ho_ten:        yup.string().required('Vui lòng nhập họ tên người nhận'),
  so_dien_thoai: yup.string().required('Vui lòng nhập số điện thoại')
    .matches(/^(0|\+84)[0-9]{9,10}$/, 'Số điện thoại không hợp lệ'),
  dia_chi:       yup.string().required('Vui lòng nhập số nhà, tên đường'),
  tinh_thanh:    yup.string().required('Vui lòng chọn Tỉnh/Thành phố'),
  phuong_xa:     yup.string().required('Vui lòng chọn Phường/Xã'),
  la_mac_dinh:   yup.boolean(),
})

const giaTriMacDinh = (dc, laDiaChiDauTien) => ({
  ho_ten: dc?.ho_ten || '',
  so_dien_thoai: dc?.so_dien_thoai || '',
  dia_chi: dc?.dia_chi || '',
  tinh_thanh: dc?.tinh_thanh || '',
  phuong_xa: dc?.phuong_xa || '',
  la_mac_dinh: dc ? !!dc.la_mac_dinh : laDiaChiDauTien,
})


const DiaChiFormModal = ({ show, onHide, onSaved, laDiaChiDauTien, diaChiSua = null }) => {
  const {
    register, handleSubmit, reset, setValue, watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: giaTriMacDinh(diaChiSua, laDiaChiDauTien),
  })

  const [dsTinh, setDsTinh] = useState([])
  const [dangTaiTinh, setDangTaiTinh] = useState(false)
  const [tinhCode, setTinhCode] = useState('')

  const [dsPhuongXa, setDsPhuongXa] = useState([])
  const [dangTaiPhuongXa, setDangTaiPhuongXa] = useState(false)

  const phuongXaChon = watch('phuong_xa')

  const taiDanhSachPhuongXa = async (code) => {
    setDangTaiPhuongXa(true)
    try {
      const { data } = await VN_API.get(`/p/${code}`, { params: { depth: 2 } })
      setDsPhuongXa(data?.wards || [])
      return data?.wards || []
    } catch {
      toast.error('Không tải được danh sách Phường/Xã, vui lòng thử lại')
      return []
    } finally {
      setDangTaiPhuongXa(false)
    }
  }


  useEffect(() => {
    if (!show) return

    reset(giaTriMacDinh(diaChiSua, laDiaChiDauTien))
    setTinhCode('')
    setDsPhuongXa([])

    const chuanBi = async () => {
      let ds = dsTinh
      if (ds.length === 0) {
        setDangTaiTinh(true)
        try {
          const { data } = await VN_API.get('/p/')
          ds = data || []
          setDsTinh(ds)
        } catch {
          toast.error('Không tải được danh sách Tỉnh/Thành phố, vui lòng thử lại')
        } finally {
          setDangTaiTinh(false)
        }
      }

      if (diaChiSua?.tinh_thanh) {
        const tinh = ds.find(t => t.name === diaChiSua.tinh_thanh)
        if (tinh) {
          setTinhCode(String(tinh.code))
          await taiDanhSachPhuongXa(tinh.code)
        }
      }
    }
    chuanBi()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, diaChiSua, laDiaChiDauTien])

  const chonTinh = async (e) => {
    const code = e.target.value
    setTinhCode(code)
    setDsPhuongXa([])
    setValue('phuong_xa', '', { shouldValidate: false })

    const tinh = dsTinh.find(t => String(t.code) === code)
    setValue('tinh_thanh', tinh?.name || '', { shouldValidate: true })
    if (!code) return

    await taiDanhSachPhuongXa(code)
  }

  const onSubmit = async (data) => {
    try {
      const res = diaChiSua
        ? await nguoiDungService.capNhatDiaChi(diaChiSua._id, data)
        : await nguoiDungService.themDiaChi(data)
      toast.success(diaChiSua ? 'Đã cập nhật địa chỉ' : 'Đã thêm địa chỉ giao hàng')
      onSaved?.(res.data?.data || [])
      onHide()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lưu địa chỉ thất bại')
    }
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="fs-5">{diaChiSua ? 'Sửa địa chỉ giao hàng' : 'Thêm địa chỉ giao hàng'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row className="g-3">
            <Col sm={7}>
              <Form.Label>Họ tên người nhận</Form.Label>
              <Form.Control isInvalid={!!errors.ho_ten} {...register('ho_ten')} placeholder="VD: Nguyễn Văn A" />
              <Form.Control.Feedback type="invalid">{errors.ho_ten?.message}</Form.Control.Feedback>
            </Col>
            <Col sm={5}>
              <Form.Label>Số điện thoại</Form.Label>
              <Form.Control isInvalid={!!errors.so_dien_thoai} {...register('so_dien_thoai')} placeholder="09xxxxxxxx" />
              <Form.Control.Feedback type="invalid">{errors.so_dien_thoai?.message}</Form.Control.Feedback>
            </Col>

            <Col sm={12}>
              <Form.Label>Tỉnh/Thành phố</Form.Label>
              <Form.Select
                value={tinhCode}
                onChange={chonTinh}
                isInvalid={!!errors.tinh_thanh}
                disabled={dangTaiTinh}
              >
                <option value="">{dangTaiTinh ? 'Đang tải...' : '-- Chọn Tỉnh/Thành phố --'}</option>
                {dsTinh.map(t => (
                  <option key={t.code} value={t.code}>{t.name}</option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{errors.tinh_thanh?.message}</Form.Control.Feedback>
            </Col>

            <Col sm={12}>
              <Form.Label>Phường/Xã</Form.Label>
              <Form.Select
                value={phuongXaChon}
                onChange={(e) => setValue('phuong_xa', e.target.value, { shouldValidate: true })}
                isInvalid={!!errors.phuong_xa}
                disabled={!tinhCode || dangTaiPhuongXa}
              >
                <option value="">
                  {!tinhCode ? 'Vui lòng chọn Tỉnh/Thành phố trước' : dangTaiPhuongXa ? 'Đang tải...' : '-- Chọn Phường/Xã --'}
                </option>
                {dsPhuongXa.map(w => (
                  <option key={w.code} value={w.name}>{w.name}</option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{errors.phuong_xa?.message}</Form.Control.Feedback>
              {dangTaiPhuongXa && (
                <div className="mt-1 text-muted small d-flex align-items-center gap-1">
                  <Spinner animation="border" size="sm" /> Đang tải danh sách phường/xã...
                </div>
              )}
            </Col>

            <Col sm={12}>
              <Form.Label>Số nhà, tên đường</Form.Label>
              <Form.Control isInvalid={!!errors.dia_chi} {...register('dia_chi')} placeholder="VD: 123 Đường Trái Cây" />
              <Form.Control.Feedback type="invalid">{errors.dia_chi?.message}</Form.Control.Feedback>
            </Col>

            <Col sm={12}>
              <Form.Check
                type="checkbox"
                id="cb_dia_chi_mac_dinh"
                label="Đặt làm địa chỉ mặc định"
                disabled={laDiaChiDauTien && !diaChiSua}
                {...register('la_mac_dinh')}
              />
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="light" onClick={onHide} disabled={isSubmitting}>Hủy</Button>
          <Button type="submit" className="btn-fruit-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Đang lưu...' : 'Lưu địa chỉ'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

export default DiaChiFormModal
