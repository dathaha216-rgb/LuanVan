import crypto from 'crypto'
import qs from 'qs'


function sapXepDoiTuong(obj) {
  const sapXep = {}
  const keys = Object.keys(obj).sort()
  for (const key of keys) {
    sapXep[key] = encodeURIComponent(obj[key]).replace(/%20/g, '+')
  }
  return sapXep
}


function boDauTiengViet(str = '') {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
}


export function taoNoiDungDonHang(chiTiet = [], maxLen = 250) {
  if (!chiTiet.length) return 'Thanh toan don hang'

  const dsTen = chiTiet.map(ct => `${boDauTiengViet(ct.ten_SP)} x${ct.so_luong}`)
  let noiDung = `Thanh toan don hang: ${dsTen.join(', ')}`

  if (noiDung.length > maxLen) {
    noiDung = noiDung.slice(0, maxLen - 3) + '...'
  }
  return noiDung
}


export function taoUrlThanhToanVNPay({ donHangId, soTien, diaChiIp, orderInfo }) {
  const tmnCode   = process.env.VNP_TMN_CODE
  const secretKey = process.env.VNP_HASH_SECRET
  const vnpUrl    = process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
  const returnUrl = process.env.VNP_RETURN_URL

  const now = new Date()
  const createDate = now.toISOString().replace(/[-:T.Z]/g, '').slice(0, 14) // yyyyMMddHHmmss

  const txnRef = `${donHangId}_${Date.now()}`

  let vnpParams = {
    vnp_Version:    '2.1.0',
    vnp_Command:    'pay',
    vnp_TmnCode:    tmnCode,
    vnp_Locale:     'vn',
    vnp_CurrCode:   'VND',
    vnp_TxnRef:     txnRef,
    vnp_OrderInfo:  orderInfo || `Thanh toan don hang ${donHangId}`,
    vnp_OrderType:  'other',
    vnp_Amount:     Math.round(soTien) * 100,
    vnp_ReturnUrl:  returnUrl,
    vnp_IpAddr:     diaChiIp || '127.0.0.1',
    vnp_CreateDate: createDate,
  }

  vnpParams = sapXepDoiTuong(vnpParams)

  const signData = qs.stringify(vnpParams, { encode: false })
  const hmac = crypto.createHmac('sha512', secretKey)
  const secureHash = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex')

  vnpParams.vnp_SecureHash = secureHash

  const paymentUrl = `${vnpUrl}?${qs.stringify(vnpParams, { encode: false })}`
  return { paymentUrl, txnRef }
}

export function xacThucChuKyVNPay(query) {
  const vnpParams = { ...query }
  const secureHash = vnpParams.vnp_SecureHash

  delete vnpParams.vnp_SecureHash
  delete vnpParams.vnp_SecureHashType

  const sapXep = sapXepDoiTuong(vnpParams)
  const signData = qs.stringify(sapXep, { encode: false })
  const hmac = crypto.createHmac('sha512', process.env.VNP_HASH_SECRET)
  const checkHash = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex')

  return checkHash === secureHash
}


export function layDonHangIdTuTxnRef(txnRef) {
  return txnRef?.split('_')[0]
}