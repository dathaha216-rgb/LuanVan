import { Outlet } from 'react-router-dom'

// TODO: Import Header, Footer components
const MainLayout = () => (
  <div className="app-wrapper">
    {/* <Header /> */}
    <main className="main-content">
      <Outlet />
    </main>
    {/* <Footer /> */}
  </div>
)

export default MainLayout
