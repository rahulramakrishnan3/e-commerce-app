import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiChevronDown, FiMenu, FiMoon, FiSearch, FiShoppingBag, FiSun, FiX } from 'react-icons/fi'
import { Link, NavLink } from 'react-router-dom'
import {
  logoutUser,
  selectCurrentUser,
  selectIsAuthenticated,
} from '../../redux/slices/authSlice.js'
import {
  removeItem,
  selectCartItemCount,
  selectCartItems,
  selectCartSubtotal,
} from '../../redux/slices/cartSlice.js'
import { formatCurrency } from '../../utils/formatCurrency.js'

const navigation = [
  { label: 'Shop', to: '/shop' },
  { label: 'Our story', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileMenuRef = useRef(null)
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = window.localStorage.getItem('evening-couture')
    if (savedMode) {
      return savedMode === 'dark'
    }
    return document.documentElement.classList.contains('dark')
  })
  const dispatch = useDispatch()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectCurrentUser)
  const cartItemCount = useSelector(selectCartItemCount)
  const cartItems = useSelector(selectCartItems)
  const subtotal = useSelector(selectCartSubtotal)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    if (!profileOpen) {
      return undefined
    }

    const closeOnOutsideClick = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [profileOpen])

  const toggleTheme = () => {
    const nextMode = !darkMode
    document.documentElement.classList.toggle('dark', nextMode)
    window.localStorage.setItem('evening-couture', nextMode ? 'dark' : 'light')
    setDarkMode(nextMode)
  }

  const linkClass = ({ isActive }) =>
    `text-xs font-semibold uppercase tracking-widest transition-colors hover:text-burgundy dark:hover:text-brushed-gold ${
      isActive ? 'border-b border-zari pb-2 text-burgundy dark:text-brushed-gold' : 'text-taupe dark:text-ash-gold'
    }`

  const signOut = () => {
    dispatch(logoutUser())
    setMenuOpen(false)
    setProfileOpen(false)
  }

  return (
    <>
      <div className="bg-burgundy px-4 py-2 text-center text-xs font-semibold uppercase tracking-widest text-ivory dark:bg-brushed-gold dark:text-velvet">
        Complimentary insured delivery across India
      </div>
      <header className="relative z-10 border-b border-parchment bg-ivory dark:border-plum-border dark:bg-velvet">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            className="font-serif text-xl font-semibold tracking-[0.03em] text-espresso dark:text-warm-pearl sm:text-2xl"
            to="/"
            onClick={() => setMenuOpen(false)}
          >
            Knit and Thread
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
            {navigation.map((item) => (
              <NavLink key={item.label} className={linkClass} to={item.to}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-6 md:flex">
            {isAuthenticated ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  aria-expanded={profileOpen}
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-taupe hover:text-burgundy dark:text-ash-gold dark:hover:text-brushed-gold"
                  onClick={() => setProfileOpen((isOpen) => !isOpen)}
                  type="button"
                >
                  {user.name}
                  <FiChevronDown aria-hidden="true" size={14} />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-3 w-52 border border-parchment bg-ivory p-2 text-left dark:border-plum-border dark:bg-velvet">
                    {user.role === 'admin' && (
                      <NavLink
                        className="block px-3 py-3 text-xs font-semibold uppercase tracking-widest text-burgundy hover:bg-champagne dark:text-brushed-gold dark:hover:bg-plum-charcoal"
                        onClick={() => setProfileOpen(false)}
                        to="/admin/products/bulk"
                      >
                        Add products
                      </NavLink>
                    )}
                    <NavLink
                      className="block px-3 py-3 text-xs font-semibold uppercase tracking-widest text-taupe hover:bg-champagne dark:text-ash-gold dark:hover:bg-plum-charcoal"
                      onClick={() => setProfileOpen(false)}
                      to="/orders"
                    >
                      My orders
                    </NavLink>
                    <button
                      className="block w-full px-3 py-3 text-left text-xs font-semibold uppercase tracking-widest text-taupe hover:bg-champagne dark:text-ash-gold dark:hover:bg-plum-charcoal"
                      onClick={signOut}
                      type="button"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <NavLink className={linkClass} to="/login">
                Sign in
              </NavLink>
            )}
            <Link
              aria-label="Search collection"
              className="rounded-sm p-2 text-espresso hover:text-burgundy dark:text-warm-pearl dark:hover:text-brushed-gold"
              to="/shop"
            >
              <FiSearch aria-hidden="true" size={18} />
            </Link>
            <button
              aria-label="Open shopping bag"
              className="relative rounded-sm p-2 text-espresso transition-colors hover:text-burgundy dark:text-warm-pearl dark:hover:text-brushed-gold"
              onClick={() => setBagOpen(true)}
              type="button"
            >
              <FiShoppingBag aria-hidden="true" size={20} />
              {cartItemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center border border-zari bg-burgundy px-1 text-[10px] text-ivory dark:bg-brushed-gold dark:text-velvet">
                  {cartItemCount}
                </span>
              )}
            </button>
            <button
              aria-label={darkMode ? 'Use daytime storefront' : 'Use evening couture mode'}
              className="rounded-sm p-2 text-taupe hover:text-burgundy dark:text-ash-gold dark:hover:text-brushed-gold"
              onClick={toggleTheme}
              type="button"
            >
              {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
          </div>

          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded p-2 text-[#34362f] hover:bg-[#efeee8] md:hidden"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            type="button"
          >
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1 border-t border-[#e9e6de] px-5 py-3 md:hidden"
          >
            {navigation.map((item) => (
              <NavLink
                key={item.label}
                className={({ isActive }) =>
                  `rounded px-3 py-3 text-sm ${
                    isActive ? 'bg-[#edeee8] text-[#526553]' : 'text-[#625f57]'
                  }`
                }
                onClick={() => setMenuOpen(false)}
                to={item.to}
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <>
                <NavLink
                  className="rounded px-3 py-3 text-sm font-semibold text-espresso dark:text-warm-pearl"
                  onClick={() => setMenuOpen(false)}
                  to="/orders"
                >
                  {user.name} · Profile
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink
                    className="rounded px-3 py-3 text-sm text-burgundy dark:text-brushed-gold"
                    onClick={() => setMenuOpen(false)}
                    to="/admin/products/bulk"
                  >
                    Add products
                  </NavLink>
                )}
                <button
                  className="rounded px-3 py-3 text-left text-sm text-[#625f57]"
                  onClick={signOut}
                  type="button"
                >
                  Sign out
                </button>
              </>
            ) : (
              <NavLink
                className="rounded px-3 py-3 text-sm text-[#625f57]"
                onClick={() => setMenuOpen(false)}
                to="/login"
              >
                Sign in
              </NavLink>
            )}
            <button
              className="rounded-sm px-3 py-3 text-left text-xs font-semibold uppercase tracking-widest text-taupe dark:text-ash-gold"
              onClick={() => {
                setMenuOpen(false)
                setBagOpen(true)
              }}
              type="button"
            >
              Shopping bag ({cartItemCount})
            </button>
            <button
              className="rounded-sm px-3 py-3 text-left text-xs font-semibold uppercase tracking-widest text-taupe dark:text-ash-gold"
              onClick={toggleTheme}
              type="button"
            >
              {darkMode ? 'Daytime storefront' : 'Evening couture'}
            </button>
          </nav>
        )}
      </header>
      {bagOpen && (
        <div className="fixed inset-0 z-50">
          <button
            aria-label="Close shopping bag"
            className="absolute inset-0 bg-velvet/40"
            onClick={() => setBagOpen(false)}
            type="button"
          />
          <aside className="absolute right-0 top-0 h-full w-full max-w-md border-l border-parchment bg-ivory p-6 text-espresso dark:border-plum-border dark:bg-velvet dark:text-warm-pearl">
            <div className="flex items-center justify-between border-b border-parchment pb-5 dark:border-plum-border">
              <h2 className="font-serif text-3xl">Your bag</h2>
              <button
                aria-label="Close shopping bag"
                className="p-2"
                onClick={() => setBagOpen(false)}
                type="button"
              >
                <FiX size={22} />
              </button>
            </div>
            <div className="mt-5 max-h-[calc(100%-220px)] overflow-y-auto">
              {cartItems.length === 0 ? (
                <p className="py-12 text-sm text-taupe dark:text-ash-gold">Your bag is empty.</p>
              ) : (
                cartItems.map((item) => (
                  <article key={item.lineId} className="flex gap-4 border-b border-parchment py-4 dark:border-plum-border">
                    <Link
                      className="h-28 w-24 shrink-0 border border-parchment bg-champagne dark:border-plum-border"
                      onClick={() => setBagOpen(false)}
                      to={`/products/${item.productId}`}
                    >
                      {item.product.images?.[0] && (
                        <img alt="" className="h-full w-full object-cover" src={item.product.images[0]} />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-lg">{item.product.name}</p>
                      <p className="mt-1 text-xs text-taupe dark:text-ash-gold">
                        {[item.size, item.color].filter(Boolean).join(' · ') || 'Standard selection'}
                      </p>
                      <p className="mt-2 text-xs text-vermilion">Custom stitching on request</p>
                      <p className="mt-3 text-sm font-semibold">{formatCurrency(item.product.price * item.quantity)}</p>
                    </div>
                    <button
                      aria-label={`Remove ${item.product.name}`}
                      className="h-fit p-1"
                      onClick={() => dispatch(removeItem(item.lineId))}
                      type="button"
                    >
                      <FiX size={16} />
                    </button>
                  </article>
                ))
              )}
            </div>
            {cartItems.length > 0 && (
              <div className="absolute bottom-0 left-0 right-0 border-t border-parchment bg-ivory p-6 dark:border-plum-border dark:bg-velvet">
                <p className="mb-2 text-xs text-taupe dark:text-ash-gold">Complimentary insured shipping</p>
                <div className="flex justify-between font-serif text-xl">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <Link
                  className="app-primary-button mt-5 flex items-center justify-center"
                  onClick={() => setBagOpen(false)}
                  to={isAuthenticated ? '/checkout' : '/login'}
                >
                  {isAuthenticated ? 'Continue to checkout' : 'Sign in to checkout'}
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  )
}

export default Navbar
