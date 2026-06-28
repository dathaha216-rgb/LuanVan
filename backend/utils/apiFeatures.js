// Tiện ích lọc, sắp xếp, phân trang cho API
class APIFeatures {
  constructor(query, queryStr) {
    this.query = query
    this.queryStr = queryStr
  }

  filter() {
    const queryObj = { ...this.queryStr }
    const excluded = ['page', 'sort', 'limit', 'fields', 'keyword']
    excluded.forEach(el => delete queryObj[el])

    // Lọc theo giá: ?gia[gte]=10000&gia[lte]=100000
    let queryStr = JSON.stringify(queryObj)
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`)
    this.query = this.query.find(JSON.parse(queryStr))
    return this
  }

  search() {
    if (this.queryStr.keyword) {
      const keyword = {
        $or: [
          { ten_SP: { $regex: this.queryStr.keyword, $options: 'i' } },
          { tags:   { $regex: this.queryStr.keyword, $options: 'i' } },
        ]
      }
      this.query = this.query.find(keyword)
    }
    return this
  }

  sort() {
    const sortBy = this.queryStr.sort
      ? this.queryStr.sort.split(',').join(' ')
      : '-ngay_tao'
    this.query = this.query.sort(sortBy)
    return this
  }

  paginate(defaultLimit = 12) {
    const page  = parseInt(this.queryStr.page)  || 1
    const limit = parseInt(this.queryStr.limit) || defaultLimit
    const skip  = (page - 1) * limit
    this.query  = this.query.skip(skip).limit(limit)
    this.page   = page
    this.limit  = limit
    return this
  }
}

export default APIFeatures
