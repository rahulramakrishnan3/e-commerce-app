import { Outlet } from 'react-router-dom'
import Footer from './site/Footer.jsx'
import Navbar from './site/Navbar.jsx'

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-espresso dark:bg-velvet dark:text-warm-pearl">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default SiteLayout
