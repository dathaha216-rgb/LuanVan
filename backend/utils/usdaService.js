// backend/utils/usdaService.js
import axios from 'axios'
import { GoogleGenerativeAI } from '@google/generative-ai'

const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1'

// === Cấu hình nutrient cần lấy từ USDA ===
// Trước đây thông tin này bị tách thành 3 object riêng (MA_NUTRIENT,
// DON_VI_CHUAN, fieldTheoMa) cùng mô tả 7 nutrient giống nhau - dễ sửa
// 1 nơi quên 1 nơi. Giờ gộp lại 1 bảng duy nhất, mỗi dòng là 1 nutrient.
//
// ma: mã nutrient cố định của USDA (không đổi theo tên/ngôn ngữ, đáng tin
//     cậy hơn so khớp tên vì "Energy"/"Vitamin A" có nhiều biến thể trùng tên)
// donVi: đơn vị chuẩn kỳ vọng - dùng để cảnh báo nếu USDA trả khác
const CAU_HINH_NUTRIENT = {
  calo:       { ma: '208', donVi: 'kcal' }, // Energy
  carbs:      { ma: '205', donVi: 'g' },    // Carbohydrate, by difference
  protein:    { ma: '203', donVi: 'g' },    // Protein
  chat_xo:    { ma: '291', donVi: 'g' },    // Fiber, total dietary
  vitamin_c:  { ma: '401', donVi: 'mg' },   // Vitamin C, total ascorbic acid
  vitamin_a:  { ma: '320', donVi: 'ug' },   // Vitamin A, RAE
  kali:       { ma: '306', donVi: 'mg' },   // Potassium, K
}

// Map ngược mã -> field, build 1 lần từ CAU_HINH_NUTRIENT để tra cứu O(1)
// khi đọc foodNutrients (thay vì lặp tìm trong object mỗi lần).
const FIELD_THEO_MA = Object.fromEntries(
  Object.entries(CAU_HINH_NUTRIENT).map(([field, cfg]) => [cfg.ma, field])
)

// === Dịch tên sản phẩm tiếng Việt sang tiếng Anh bằng Gemini ===
// USDA FoodData Central chỉ index thực phẩm bằng tiếng Anh, nên tra trực tiếp
// tên tiếng Việt ("Xoài cát Hòa Lộc") gần như luôn trả về rỗng.
async function dichTenSangTiengAnh(tenSanPham) {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('Chưa cấu hình GEMINI_API_KEY - bỏ qua bước dịch tên, dùng tên gốc')
    return tenSanPham
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    })

    const result = await model.generateContent(
      `Dịch tên thực phẩm sau sang tên tiếng Anh NGẮN GỌN, THÔNG DỤNG nhất ` +
      `để tra cứu trên USDA FoodData Central (chỉ trả về 1-2 từ, không giải thích, ` +
      `không markdown, ví dụ "Xoài cát Hòa Lộc" -> "mango", "Cam sành" -> "orange"): ${tenSanPham}`
    )

    return result.response.text().trim().replace(/["'.]/g, '') || tenSanPham
  } catch (error) {
    console.error(`Lỗi dịch tên "${tenSanPham}" qua Gemini:`, error.message)
    return tenSanPham // Fallback: vẫn thử tra USDA bằng tên gốc nếu dịch lỗi
  }
}

// === Lọc & chọn bản ghi USDA phù hợp nhất ===
// USDA hay trả lẫn nhiều dạng chế biến của cùng 1 loại quả (sấy khô, đóng
// hộp, nước ép...) có giá trị dinh dưỡng lệch xa bản tươi - cần loại trừ.
const TU_KHOA_LOAI_TRU = [
  'dried', 'dehydrated', 'juice', 'nectar', 'canned', 'candied',
  'jam', 'jelly', 'syrup', 'puree', 'powder', 'extract',
  'frozen', 'cooked', 'baby food', 'sauce', 'chip', 'leather',
  'sweetened', 'in syrup', 'drink', 'cocktail', 'concentrate',
]

// Foundation/SR Legacy = dữ liệu chuẩn hóa của USDA, đáng tin hơn Branded
// (hãng tự khai báo) và Survey/FNDDS (số liệu khảo sát, ước lượng).
const DIEM_DATA_TYPE = { 'Foundation': 3, 'SR Legacy': 3, 'Survey (FNDDS)': 1, 'Branded': 0 }

function laBanGhiDaCheBien(food) {
  const desc = (food.description || '').toLowerCase()
  return TU_KHOA_LOAI_TRU.some(tuKhoa => desc.includes(tuKhoa))
}

// Chọn bản ghi phù hợp nhất trong danh sách USDA trả về: ưu tiên bản "tươi"
// (loại dried/juice/canned...), trong số đó ưu tiên dataType chuẩn, rồi mới
// đến thứ tự độ liên quan mặc định của USDA - KHÔNG lấy thẳng foods[0].
function chonBanGhiPhuHop(foods, tenTiengAnh) {
  const banGhiTuoi = foods.filter(f => !laBanGhiDaCheBien(f))
  const ungVien = banGhiTuoi.length > 0 ? banGhiTuoi : foods // Nếu tất cả đều "đã chế biến" thì đành chấp nhận, còn hơn không có gì

  const ketQua = [...ungVien].sort(
    (a, b) => (DIEM_DATA_TYPE[b.dataType] ?? 0) - (DIEM_DATA_TYPE[a.dataType] ?? 0)
  )[0]

  if (banGhiTuoi.length === 0) {
    console.warn(
      `Cảnh báo: không tìm thấy bản ghi "tươi/raw" rõ ràng cho "${tenTiengAnh}", ` +
      `tạm dùng "${ketQua.description}" (dataType: ${ketQua.dataType}). Cần kiểm tra thủ công.`
    )
  }
  return ketQua
}

// === Đọc các nutrient cần thiết từ 1 bản ghi USDA, trả về số thuần ===
// Match theo nutrientNumber (mã cố định), không theo tên, vì tên có thể
// trùng giữa nhiều nutrient khác nhau (vd nhiều biến thể của "Vitamin A").
function trichXuatNutrient(food, tenSanPham) {
  const ketQua = Object.fromEntries(
    Object.keys(CAU_HINH_NUTRIENT).map(field => [field, 0])
  )

  food.foodNutrients?.forEach(nutrient => {
    // USDA trả mã nutrient ở field "nutrientNumber" (search) hoặc "number" (detail)
    const ma = String(nutrient.nutrientNumber ?? nutrient.number ?? '')
    const field = FIELD_THEO_MA[ma]
    if (!field) return // Nutrient ngoài danh sách cần, bỏ qua

    // Kiểm tra đơn vị trước khi lưu - không giả định USDA luôn trả đúng đơn vị
    const donViNhan = (nutrient.unitName || '').toLowerCase()
    const donViChuan = CAU_HINH_NUTRIENT[field].donVi
    if (donViNhan !== donViChuan) {
      console.warn(
        `Cảnh báo đơn vị: nutrient "${nutrient.nutrientName}" (mã ${ma}) ` +
        `của "${tenSanPham}" trả về đơn vị "${donViNhan}", kỳ vọng "${donViChuan}". ` +
        `Bỏ qua giá trị này để tránh lưu sai đơn vị, cần kiểm tra thủ công.`
      )
      return
    }

    ketQua[field] = Math.round((nutrient.value ?? 0) * 10) / 10 // giữ 1 chữ số thập phân
  })

  return ketQua
}

// Ghép số + đơn vị thành 1 chuỗi cho mỗi thuộc tính, ví dụ 60.1 + "kcal" -> "60.1 kcal"
function ghepDonVi(soThuan) {
  return Object.fromEntries(
    Object.entries(soThuan).map(([field, soLuong]) => [
      field, `${soLuong} ${CAU_HINH_NUTRIENT[field].donVi}`
    ])
  )
}

export async function layDuLieuDinhDuongUSDA(tenSanPham) {
  if (!process.env.USDA_API_KEY) {
    console.warn('Chưa cấu hình USDA_API_KEY trong file .env')
    return null
  }

  try {
    const tenTiengAnh = await dichTenSangTiengAnh(tenSanPham)
    console.log(`Tra USDA cho "${tenSanPham}" bằng tên tiếng Anh: "${tenTiengAnh}"`)

    const { data } = await axios.get(`${USDA_BASE_URL}/foods/search`, {
      params: {
        api_key: process.env.USDA_API_KEY,
        query: tenTiengAnh,
        // Lấy nhiều ứng viên (không chỉ 3) để có đủ lựa chọn lọc bỏ các
        // dạng chế biến (dried/juice/canned...) trước khi chọn bản ghi cuối.
        pageSize: 10,
        requireAllWords: true,
      },
    })

    if (!data.foods?.length) {
      console.log(`Không tìm thấy dữ liệu dinh dưỡng cho: ${tenSanPham} (tra bằng "${tenTiengAnh}")`)
      return null
    }

    // Chọn bản ghi phù hợp nhất - không lấy thẳng foods[0], đây là nguyên
    // nhân gốc rễ của lỗi lấy nhầm "Mango, dried" thay vì "Mangos, raw"
    const food = chonBanGhiPhuHop(data.foods, tenTiengAnh)
    const soThuan = trichXuatNutrient(food, tenSanPham)

    const dinhDuong = {
      ...ghepDonVi(soThuan),
      mo_ta_dd: food.description || '',
      loi_ich: [],
      doi_tuong_phu_hop: [],
      doi_tuong_han_che: [],
    }

    console.log(
      `Đã lấy thành công dinh dưỡng USDA cho: ${tenSanPham} ` +
      `(nguồn: "${food.description}", dataType: ${food.dataType}, fdcId: ${food.fdcId})`
    )
    return dinhDuong

  } catch (error) {
    console.error(`Lỗi USDA API cho ${tenSanPham}:`, error.message)
    if (error.response) {
      console.error('Status:', error.response.status)
      console.error('Data:', error.response.data)
    }
    return null
  }
}