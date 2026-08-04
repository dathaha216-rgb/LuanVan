export const boMarkdown = (text) => {
  if (!text) return text
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`{1,3}([^`]*)`{1,3}/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[*+]\s+/gm, '- ')
}


export const thoiGianTuongDoi = (v) => {
  if (!v) return ''
  const giay = Math.floor((Date.now() - new Date(v).getTime()) / 1000)
  if (giay < 60) return 'Vừa xong'
  const phut = Math.floor(giay / 60)
  if (phut < 60) return `${phut} phút trước`
  const gio = Math.floor(phut / 60)
  if (gio < 24) return `${gio} giờ trước`
  const ngay = Math.floor(gio / 24)
  if (ngay < 7) return `${ngay} ngày trước`
  return new Date(v).toLocaleDateString('vi-VN')
}
