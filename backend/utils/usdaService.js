import axios from 'axios'
import { GoogleGenerativeAI } from '@google/generative-ai'

const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1'

const CAU_HINH_NUTRIENT = {
  calo:      { ma: '208', donVi: 'kcal' },
  carbs:     { ma: '205', donVi: 'g'    },
  protein:   { ma: '203', donVi: 'g'    },
  chat_xo:   { ma: '291', donVi: 'g'    },
  vitamin_c: { ma: '401', donVi: 'mg'   },
  vitamin_a: { ma: '320', donVi: 'ug'   },
  kali:      { ma: '306', donVi: 'mg'   },
}

const FIELD_THEO_MA = {
  ...Object.fromEntries(
    Object.entries(CAU_HINH_NUTRIENT).map(([field, cfg]) => [cfg.ma, field])
  ),
  '957':  'calo',
  '1008': 'calo',
}


async function dichTenSangTiengAnh(tenSanPham) {
  if (!process.env.GEMINI_API_KEY) return tenSanPham
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-flash-latest' })
    const result = await model.generateContent(
      `Dịch tên thực phẩm sau sang tiếng Anh để tra cứu USDA FoodData Central. ` +
      `Giữ lại MÀU SẮC và ĐẶC ĐIỂM GIỐNG quan trọng ảnh hưởng đến dinh dưỡng. ` +
      `Trả về 1-3 từ tiếng Anh phổ thông nhất. Không giải thích, không markdown. ` +
      `Ví dụ: "Bưởi da xanh" → "pomelo", "Quýt đường" → "tangerine", ` +
      `"Cam sành" → "orange", "Dưa hấu" → "watermelon", "Sầu riêng" → "durian", ` +
      `"Bưởi ruột hồng" → "pink grapefruit", "Nho đen" → "black grape". ` +
      `Tên cần dịch: ${tenSanPham}`
    )
    return result.response.text().trim().replace(/["'.]/g, '') || tenSanPham
  } catch (err) {
    console.error(`Lỗi dịch tên "${tenSanPham}":`, err.message)
    return tenSanPham
  }
}


const TU_KHOA_LOAI_TRU = [
  'dried','dehydrated','juice','nectar','canned','candied','jam','jelly',
  'syrup','puree','powder','extract','frozen','cooked','baby food','sauce',
  'chip','leather','sweetened','in syrup','drink','cocktail','concentrate',
  'pickled','preserved','smoked','fermented','sun-dried',
  'pastry','cake','cookie','biscuit','pie','muffin','bread','candy',
  'chocolate','yogurt','ice cream','sorbet','smoothie','soda','wine','beer',
  'sparkling water',
]

const TU_KHOA_BO_PHAN_KHONG_AN = [
  'peel','peels','rind','zest','seed','seeds','pit','pits','core',
  'leaf','leaves','stem','stems','husk','shell','skin only',
]

const PATTERN_WHITELIST = ['raw or frozen', 'fresh or frozen', 'raw, frozen']

const DIEM_DATA_TYPE = { 'SR Legacy': 4, 'Foundation': 3, 'Survey (FNDDS)': 1, 'Branded': 0 }

function diemBoSung(food) {
  const desc = (food.description || '').toLowerCase()
  if (desc.includes(', raw') || desc.startsWith('raw ')) return 2
  if (desc.includes('fresh')) return 1
  return 0
}

function donGianHoaSoNhieu(tu) {
  const w = tu.toLowerCase()
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('oes'))                 return w.slice(0, -2)
  if (w.endsWith('ses'))                 return w.slice(0, -2)
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

function tachTuChuanHoa(chuoi) {
  return (chuoi.toLowerCase().match(/[a-z]+/g) || []).map(donGianHoaSoNhieu)
}

function khopTenChinh(food, tenTiengAnh) {
  const tenChinh   = (food.description || '').split(',')[0]
  const tuTenChinh = tachTuChuanHoa(tenChinh)
  const tuQuery    = tachTuChuanHoa(tenTiengAnh).filter(w => w.length >= 3)
  return tuQuery.length > 0 && tuQuery.every(w => tuTenChinh.includes(w))
}

function diemKhopQuery(food, query) {
  if (!query) return 0
  const tuFood  = tachTuChuanHoa(food.description || '')
  const tuQuery = tachTuChuanHoa(query).filter(w => w.length >= 3)
  return tuQuery.filter(w => tuFood.includes(w)).length
}

function laBanGhiDaCheBien(food) {
  const desc = (food.description || '').toLowerCase()
  if (PATTERN_WHITELIST.some(p => desc.includes(p))) return false
  return TU_KHOA_LOAI_TRU.some(tk => desc.includes(tk))
}

function laBoPhanKhongAn(food) {
  const desc = (food.description || '').toLowerCase()
  return TU_KHOA_BO_PHAN_KHONG_AN.some(tk => desc.includes(tk))
}

function chonBanGhiPhuHop(foods, tenTiengAnh) {
  const tuoi = foods.filter(f => !laBanGhiDaCheBien(f))

  const khongPhaiBoPhan = tuoi.filter(f => !laBoPhanKhongAn(f))
  const ungVien = khongPhaiBoPhan.length > 0 ? khongPhaiBoPhan
    : (tuoi.length > 0 ? tuoi : foods)

  const chon = [...ungVien]
    .map((food, i) => ({ food, i }))
    .sort((a, b) => {
      const dtc = (khopTenChinh(b.food, tenTiengAnh) ? 1 : 0) - (khopTenChinh(a.food, tenTiengAnh) ? 1 : 0)
      if (dtc !== 0) return dtc

      const ddt = (DIEM_DATA_TYPE[b.food.dataType] ?? 0) - (DIEM_DATA_TYPE[a.food.dataType] ?? 0)
      if (ddt !== 0) return ddt

      const dbs = diemBoSung(b.food) - diemBoSung(a.food)
      if (dbs !== 0) return dbs

      const dkq = diemKhopQuery(b.food, tenTiengAnh) - diemKhopQuery(a.food, tenTiengAnh)
      if (dkq !== 0) return dkq

      return a.i - b.i
    })[0].food

  if (tuoi.length === 0) {
    console.warn(`Không tìm bản ghi tươi cho "${tenTiengAnh}", dùng: "${chon.description}"`)
  } else {
    console.log(`Chọn: "${chon.description}" (${chon.dataType})`)
  }

  return chon
}


function trichXuatNutrient(food) {
  const ketQua = Object.fromEntries(Object.keys(CAU_HINH_NUTRIENT).map(f => [f, 0]))

  food.foodNutrients?.forEach(n => {
    const ma     = String(n.nutrientNumber ?? n.nutrient?.number ?? n.number ?? '').trim()
    const field  = FIELD_THEO_MA[ma]
    if (!field) return

    const value      = n.value ?? n.amount ?? 0
    const donViNhan  = (n.unitName ?? n.nutrient?.unitName ?? '').toLowerCase().trim()
    const donViChuan = CAU_HINH_NUTRIENT[field].donVi.toLowerCase()

    if (donViNhan && donViNhan !== donViChuan) return
    if (ketQua[field] === 0) ketQua[field] = Math.round(value * 10) / 10
  })

  return ketQua
}

function ghepDonVi(soThuan) {
  return Object.fromEntries(
    Object.entries(soThuan).map(([f, v]) => [f, `${v} ${CAU_HINH_NUTRIENT[f].donVi}`])
  )
}


function duLieuDuTinCay(soThuan, food, tenTiengAnh) {
  if (food.dataType === 'Branded') return false

  const tuQuery = tachTuChuanHoa(tenTiengAnh).filter(w => w.length >= 3)
  if (tuQuery.length > 0) {
    const tyLeKhop = diemKhopQuery(food, tenTiengAnh) / tuQuery.length
    if (tyLeKhop < 0.5) return false
  }

  const soFieldCoGiaTri = Object.values(soThuan).filter(v => v > 0).length
  return soThuan.calo > 0 && soFieldCoGiaTri >= 3
}


async function layDinhDuongTuGemini(tenSanPham) {
  if (!process.env.GEMINI_API_KEY) return null
  console.log(`Dùng Gemini cho "${tenSanPham}"...`)
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-flash-latest' })
    const result = await model.generateContent(
      `Bạn là chuyên gia dinh dưỡng. Cung cấp thông tin dinh dưỡng TRÊN 100g của "${tenSanPham}" ` +
      `(phần ăn được, tươi sống, chưa chế biến). ` +
      `Chỉ trả về JSON hợp lệ, KHÔNG markdown, KHÔNG giải thích. ` +
      `Định dạng: {"calo":XX,"carbs":XX,"protein":XX,"chat_xo":XX,"vitamin_c":XX,"vitamin_a":XX,"kali":XX}\n` +
      `Đơn vị: calo(kcal), carbs/protein/chat_xo(g), vitamin_c/kali(mg), vitamin_a(ug). Chỉ số, không đơn vị.`
    )
    const text   = result.response.text().trim().replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(text)
    const fields = ['calo','carbs','protein','chat_xo','vitamin_c','vitamin_a','kali']
    if (!fields.every(f => typeof parsed[f] === 'number')) throw new Error('JSON thiếu field')
    if (parsed.calo <= 0 || parsed.calo > 900) throw new Error(`Calo không hợp lý: ${parsed.calo}`)
    const soThuan = Object.fromEntries(fields.map(f => [f, Math.round(parsed[f] * 10) / 10]))
    console.log(`Gemini cho "${tenSanPham}": calo=${soThuan.calo} kcal`)
    return {
      ...ghepDonVi(soThuan),
      mo_ta_dd: `Dữ liệu dinh dưỡng cho ${tenSanPham} (tham chiếu từ AI)`,
      loi_ich: [], doi_tuong_phu_hop: [], doi_tuong_han_che: [],
    }
  } catch (err) {
    console.error(`Lỗi Gemini cho "${tenSanPham}":`, err.message)
    return null
  }
}


async function timKiemUSDA(query, chiNguonTinCay) {
  const params = {
    api_key:  process.env.USDA_API_KEY,
    query,
    pageSize: 25,
  }
  if (chiNguonTinCay) {
    params.dataType = 'Foundation,SR Legacy'
  } else {
    params.requireAllWords = true
  }
  const { data } = await axios.get(`${USDA_BASE_URL}/foods/search`, { params })
  return data.foods || []
}


export async function layDuLieuDinhDuongUSDA(tenSanPham) {
  if (!process.env.USDA_API_KEY) {
    console.warn('Chưa cấu hình USDA_API_KEY — dùng Gemini')
    return layDinhDuongTuGemini(tenSanPham)
  }

  try {
    const tenTiengAnh = await dichTenSangTiengAnh(tenSanPham)
    console.log(`Tra USDA cho "${tenSanPham}" → "${tenTiengAnh}"`)

    let foods = await timKiemUSDA(tenTiengAnh, true)
    if (!foods.length) {
      foods = await timKiemUSDA(tenTiengAnh, false)
    }

    if (!foods.length) {
      console.log(`USDA không có dữ liệu → dùng Gemini`)
      return layDinhDuongTuGemini(tenSanPham)
    }

    const food  = chonBanGhiPhuHop(foods, tenTiengAnh)
    let soThuan = trichXuatNutrient(food)


    if (soThuan.calo === 0 && food.fdcId) {
      try {
        console.log(`⚠️  calo=0, fetch fdcId=${food.fdcId}...`)
        const { data: chiTiet } = await axios.get(
          `${USDA_BASE_URL}/food/${food.fdcId}`,
          { params: { api_key: process.env.USDA_API_KEY } }
        )
        const soThuanChiTiet = trichXuatNutrient(chiTiet)
        Object.entries(soThuanChiTiet).forEach(([f, v]) => {
          if (soThuan[f] === 0 && v > 0) soThuan[f] = v
        })
      } catch (e) {
        console.warn(`Không fetch được fdcId=${food.fdcId}: ${e.message}`)
      }
    }

    if (!duLieuDuTinCay(soThuan, food, tenTiengAnh)) {
      console.log(`⚠️  USDA không đủ tin cậy (${food.dataType}, khớp từ khóa thấp) → dùng Gemini`)
      return layDinhDuongTuGemini(tenSanPham)
    }

    const dinhDuong = {
      ...ghepDonVi(soThuan),
      mo_ta_dd: food.description || '',
      loi_ich: [], doi_tuong_phu_hop: [], doi_tuong_han_che: [],
    }

    console.log(
      `USDA cho "${tenSanPham}": calo=${soThuan.calo} kcal, ` +
      `carbs=${soThuan.carbs}g, vitamin_c=${soThuan.vitamin_c}mg, kali=${soThuan.kali}mg`
    )
    return dinhDuong

  } catch (err) {
    console.error(`Lỗi USDA API cho "${tenSanPham}":`, err.message)
    return layDinhDuongTuGemini(tenSanPham)
  }
}