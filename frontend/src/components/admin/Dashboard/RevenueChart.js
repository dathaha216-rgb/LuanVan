import { useMemo, useState } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip,
} from 'chart.js'

import { formatTien } from '../OrderManager/helpers'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip)

const nhanNgay  = (id) => `${String(id.ngay).padStart(2, '0')}/${String(id.thang).padStart(2, '0')}`
const nhanThang = (id) => `Th.${id.thang}/${id.nam}`


const CHE_DO = [
  { key: '7ngay',  label: '7 ngày qua' },
  { key: '30ngay', label: '30 ngày qua' },
  { key: '12thang', label: '12 tháng qua' },
]

const RevenueChart = ({ duLieuNgay, duLieuThang }) => {
  const [cheDo, setCheDo] = useState('7ngay')

  const duLieuHienThi = useMemo(() => {
    if (cheDo === '7ngay')  return duLieuNgay.slice(-7)
    if (cheDo === '30ngay') return duLieuNgay.slice(-30)
    return duLieuThang.slice(-12) // '12thang'
  }, [cheDo, duLieuNgay, duLieuThang])

  const laTheoThang = cheDo === '12thang'
  const nhan = laTheoThang ? nhanThang : nhanNgay

  const chartData = {
    labels: duLieuHienThi.map((d) => nhan(d._id)),
    datasets: [
      {
        label: 'Doanh thu',
        data: duLieuHienThi.map((d) => d.doanh_thu),
        backgroundColor: '#28a745',
        borderRadius: 6,
        maxBarThickness: 36,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const d = duLieuHienThi[ctx.dataIndex]
            return [`Doanh thu: ${formatTien(d.doanh_thu)}`, `Số đơn: ${d.so_don}`]
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        ticks: {
          callback: (v) => (v >= 1000000 ? (v / 1000000) + 'tr' : v.toLocaleString('vi-VN')),
        },
      },
    },
  }

  return (
    <div className="dashboard-card">
      <div className="dashboard-card__header">
        <h3>Phân tích doanh thu</h3>
        <div className="admin-tabs">
          {CHE_DO.map((c) => (
            <button
              key={c.key}
              className={'admin-tabs__btn' + (cheDo === c.key ? ' admin-tabs__btn--active' : '')}
              onClick={() => setCheDo(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {duLieuHienThi.length === 0 ? (
        <p className="text-muted text-center py-5 mb-0">Chưa có dữ liệu doanh thu trong khoảng thời gian này</p>
      ) : (
        <div style={{ height: 280 }}>
          <Bar data={chartData} options={options} />
        </div>
      )}
    </div>
  )
}

export default RevenueChart
