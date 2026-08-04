import asyncHandler from 'express-async-handler'
import DonHang from '../models/DonHang.js'
import { taoUrlThanhToanVNPay, xacThucChuKyVNPay, layDonHangIdTuTxnRef, taoNoiDungDonHang } from '../utils/vnpay.js'

// @route   POST /api/thanh-toan/vnpay/tao-url
export const taoUrlVNPay = asyncHandler(async (req, res) => {
  const { ma_don_hang } = req.body
  if (!ma_don_hang) {
    res.status(400); throw new Error('Thiếu mã đơn hàng')
  }

  const donHang = await DonHang.findById(ma_don_hang)
  if (!donHang) { res.status(404); throw new Error('Không tìm thấy đơn hàng') }

  if (donHang.ma_ND.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Không có quyền thanh toán đơn hàng này')
  }
  if (donHang.phuong_thuc_thanh_toan !== 'vnpay') {
    res.status(400); throw new Error('Đơn hàng này không dùng phương thức thanh toán VNPay')
  }
  if (donHang.trang_thai_thanh_toan === 'da_thanh_toan') {
    res.status(400); throw new Error('Đơn hàng đã được thanh toán trước đó')
  }

  const diaChiIp =
    req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    '127.0.0.1'

  const { paymentUrl, txnRef } = taoUrlThanhToanVNPay({
    donHangId: donHang._id.toString(),
    soTien: donHang.tong_thanh_toan,
    diaChiIp,
    orderInfo: taoNoiDungDonHang(donHang.chi_tiet),
  })

  donHang.ma_giao_dich = txnRef
  await donHang.save({ validateBeforeSave: false })

  res.json({ success: true, data: { paymentUrl } })
})


async function xuLyKetQuaVNPay(query) {
  if (!xacThucChuKyVNPay(query)) {
    return { hopLe: false, loi: 'sai_chu_ky' }
  }

  const donHangId = layDonHangIdTuTxnRef(query.vnp_TxnRef)
  const donHang = await DonHang.findById(donHangId)
  if (!donHang) {
    return { hopLe: false, loi: 'khong_tim_thay_don' }
  }

  if (donHang.ma_giao_dich !== query.vnp_TxnRef) {
    return { hopLe: false, loi: 'ma_giao_dich_khong_khop', donHang }
  }

  const soTienVNPay = Number(query.vnp_Amount) / 100
  if (soTienVNPay !== donHang.tong_thanh_toan) {
    return { hopLe: false, loi: 'sai_so_tien', donHang }
  }


  if (donHang.trang_thai_thanh_toan === 'da_thanh_toan') {
    return { hopLe: true, loi: null, donHang, daThanhCong: true, daXuLyTruoc: true }
  }

  const thanhCong = query.vnp_ResponseCode === '00' && query.vnp_TransactionStatus === '00'

  if (thanhCong) {
    donHang.trang_thai_thanh_toan = 'da_thanh_toan'
    await donHang.save({ validateBeforeSave: false })
  }

  return { hopLe: true, loi: null, donHang, daThanhCong: thanhCong }
}

// @route   GET /api/thanh-toan/vnpay/return
export const xuLyReturnVNPay = asyncHandler(async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000'
  const ketQua = await xuLyKetQuaVNPay(req.query)

  const donHangId = ketQua.donHang?._id || layDonHangIdTuTxnRef(req.query.vnp_TxnRef)
  const trangThai = ketQua.hopLe && ketQua.daThanhCong ? 'thanh_cong' : 'that_bai'

  return res.redirect(
    `${clientUrl}/thanh-toan/vnpay-return?status=${trangThai}&ma_don_hang=${donHangId || ''}`
  )
})


// @route   GET /api/thanh-toan/vnpay/ipn
export const xuLyIpnVNPay = asyncHandler(async (req, res) => {
  const ketQua = await xuLyKetQuaVNPay(req.query)

  if (!ketQua.hopLe) {
    const rspCode = ketQua.loi === 'khong_tim_thay_don' ? '01'
      : ketQua.loi === 'sai_so_tien' ? '04'
      : ketQua.loi === 'sai_chu_ky' ? '97'
      : '99'
    return res.json({ RspCode: rspCode, Message: 'Confirm Fail' })
  }

  if (ketQua.daXuLyTruoc) {
    return res.json({ RspCode: '02', Message: 'Order already confirmed' })
  }

  return res.json({ RspCode: '00', Message: 'Confirm Success' })
})