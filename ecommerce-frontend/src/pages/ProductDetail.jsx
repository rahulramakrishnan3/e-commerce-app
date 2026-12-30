import { useEffect, useState } from 'react'
import { FiMinus, FiPlus, FiX } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { addItem, selectCartItems } from '../redux/slices/cartSlice.js'
import axiosInstance from '../api/axiosInstance.js'
import { clearSelectedProduct } from '../redux/slices/productSlice.js'
import { fetchProductById } from '../redux/thunks/productThunks.js'
import { formatCurrency } from '../utils/formatCurrency.js'
import { getErrorMessage } from '../utils/getErrorMessage.js'

function ProductDetailContent({ productId }) {
  const dispatch = useDispatch()
  const { selectedProduct: product, detailStatus, error } = useSelector(
    (state) => state.products,
  )
  const cartItems = useSelector(selectCartItems)
  const user = useSelector((state) => state.auth.user)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [conciergeOpen, setConciergeOpen] = useState(false)
  const [conciergeStatus, setConciergeStatus] = useState('idle')
  const [conciergeError, setConciergeError] = useState('')

  useEffect(() => {
    dispatch(fetchProductById(productId))
    return () => dispatch(clearSelectedProduct())
  }, [dispatch, productId])

  if (detailStatus === 'loading' || detailStatus === 'idle') {
    return (
      <p aria-live="polite" className="mx-auto max-w-7xl px-5 py-24 text-[#625f57] sm:px-8">
        Loading product...
      </p>
    )
  }

  if (detailStatus === 'failed' || !product) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-24 text-center sm:px-8">
        <p className="text-sm text-[#8b3c2d]" role="alert">
          {getErrorMessage(error, 'This product could not be found.')}
        </p>
        {detailStatus === 'failed' && (
          <button
            className="mt-5 text-sm text-[#526553] underline underline-offset-4"
            onClick={() => dispatch(fetchProductById(productId))}
            type="button"
          >
            Try again
          </button>
        )}
        <Link className="mt-6 inline-block text-sm text-[#526553] underline" to="/shop">
          Return to the collection
        </Link>
      </section>
    )
  }

  const size = selectedSize || product.sizes?.[0] || ''
  const color = selectedColor || product.colors?.[0] || ''
  const quantityInCart = cartItems
    .filter((item) => item.productId === product._id)
    .reduce((total, item) => total + item.quantity, 0)
  const remainingStock = Math.max(0, product.stock - quantityInCart)
  const isInBag = quantityInCart > 0
  const updateQuantity = (delta) => {
    setQuantity((current) =>
      Math.min(remainingStock, Math.max(1, current + delta)),
    )
  }

  const handleAddToBag = () => {
    dispatch(addItem({ product, quantity, size, color }))
  }

  const handleConciergeSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setConciergeStatus('loading')
    setConciergeError('')
    const formData = new FormData(form)
    const values = Object.fromEntries(formData.entries())
    try {
      await axiosInstance.post('/concierge', {
        productId: product._id,
        name: values.name,
        email: values.email,
        phone: values.phone,
        preferredColor: values.preferredColor,
        measurements: {
          height: values.height,
          bust: values.bust,
          waist: values.waist,
          hip: values.hip,
          shoulder: values.shoulder,
          sleeve: values.sleeve,
        },
        fitDetails: values.fitDetails,
      })
      setConciergeStatus('succeeded')
      window.dispatchEvent(new Event('concierge-requests-updated'))
      form.reset()
    } catch (requestError) {
      setConciergeStatus('failed')
      setConciergeError(requestError.response?.data?.message || getErrorMessage(requestError, 'Your request could not be submitted.'))
    }
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16">
      <div className="aspect-[4/5] overflow-hidden border border-parchment bg-champagne">
        {product.images?.[0] ? (
          <img
            alt={product.name}
            className="h-full w-full object-cover"
            src={product.images[0]}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full items-center justify-center bg-gradient-to-br from-[#e7e5d9] via-[#dce1d7] to-[#c9d2c4] font-serif text-4xl text-[#526553]"
          >
            Knit &amp; Thread
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center py-4">
        <Link className="mb-8 text-sm text-[#77746b] hover:text-[#526553]" to="/shop">
          ← Back to the collection
        </Link>
        <p className="text-xs uppercase tracking-[0.2em] text-[#526553]">
          {product.category}
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-[#292b25] sm:text-5xl">
          {product.name}
        </h1>
        <p className="mt-5 text-xl font-semibold text-espresso">{formatCurrency(product.price)}</p>
        <p className="mt-3 text-sm text-taupe">
          Pure natural silk • Hand-embroidered Zari
        </p>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-vermilion">
          {product.stock > 0
            ? 'Ready to dispatch in 2–4 days'
            : 'Made to order · 3–4 weeks'}
        </p>
        <p className="mt-6 leading-7 text-[#66645b]">{product.description}</p>

        {product.sizes?.length > 0 && (
          <label className="mt-8 max-w-sm text-sm font-medium text-[#34362f]">
            Size
            <select
              className="mt-2 min-h-12 w-full border border-[#d9d6cd] bg-white px-3 outline-none focus:border-[#526553]"
              onChange={(event) => setSelectedSize(event.target.value)}
              value={size}
            >
              {product.sizes.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}

        {product.colors?.length > 0 && (
          <label className="mt-5 max-w-sm text-sm font-medium text-[#34362f]">
            Color
            <select
              className="mt-2 min-h-12 w-full border border-[#d9d6cd] bg-white px-3 outline-none focus:border-[#526553]"
              onChange={(event) => setSelectedColor(event.target.value)}
              value={color}
            >
              {product.colors.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="mt-7 flex items-center gap-5">
          <span className="text-sm font-medium text-[#34362f]">Quantity</span>
          <div className="flex min-h-11 items-center border border-[#d9d6cd]">
            <button
              aria-label="Decrease quantity"
              className="px-3 py-3 text-[#526553] disabled:text-[#aaa79e]"
              disabled={quantity <= 1}
              onClick={() => updateQuantity(-1)}
              type="button"
            >
              <FiMinus aria-hidden="true" size={14} />
            </button>
            <span aria-live="polite" className="min-w-8 text-center text-sm">
              {quantity}
            </span>
            <button
              aria-label="Increase quantity"
              className="px-3 py-3 text-[#526553] disabled:text-[#aaa79e]"
              disabled={quantity >= product.stock}
              onClick={() => updateQuantity(1)}
              type="button"
            >
              <FiPlus aria-hidden="true" size={14} />
            </button>
          </div>
          <span className="text-xs text-[#77746b]">
              {remainingStock > 0 ? `${remainingStock} available` : 'All available pieces are in your bag'}
          </span>
        </div>

        <div className="mt-8 grid max-w-lg gap-3 sm:grid-cols-2">
          {isInBag ? (
            <Link className="app-primary-button flex items-center justify-center px-5 text-center" to="/cart">
              Go to Bag
            </Link>
          ) : (
            <button
              className="app-primary-button px-5"
              disabled={remainingStock < 1}
              onClick={handleAddToBag}
              type="button"
            >
              {remainingStock < 1 ? 'Unavailable' : 'Add to Bag'}
            </button>
          )}
          <button
            className="app-primary-button px-5"
            onClick={() => {
              setConciergeOpen(true)
              setConciergeStatus('idle')
              setConciergeError('')
            }}
            type="button"
          >
            Custom Fit / Concierge
          </button>
        </div>
        <div className="mt-8 max-w-sm border-y border-parchment">
          <details className="border-b border-parchment py-4">
            <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest">Fabric &amp; Care</summary>
            <p className="mt-3 text-sm leading-6 text-taupe">Natural silk with hand-finished Zari detailing. Dry clean only and store folded in muslin.</p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest">Shipping &amp; Tailoring</summary>
            <p className="mt-3 text-sm leading-6 text-taupe">Complimentary insured delivery. Custom blouse stitching may require 3–4 weeks.</p>
          </details>
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 gap-2 border-t border-parchment bg-ivory p-3 sm:hidden">
        {isInBag ? (
          <Link className="app-primary-button flex items-center justify-center text-center" to="/cart">
            Go to Bag
          </Link>
        ) : (
          <button
            className="app-primary-button"
            disabled={remainingStock < 1}
            onClick={handleAddToBag}
            type="button"
          >
            {remainingStock < 1 ? 'Unavailable' : 'Add to Bag'}
          </button>
        )}
        <button
          className="app-primary-button px-2 text-xs"
          onClick={() => {
            setConciergeOpen(true)
            setConciergeStatus('idle')
            setConciergeError('')
          }}
          type="button"
        >
          Custom Fit
        </button>
      </div>
      {conciergeOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/50 p-0 sm:items-center sm:p-5">
          <section
            aria-labelledby="concierge-title"
            aria-modal="true"
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto bg-ivory p-5 sm:p-8"
            role="dialog"
          >
            <div className="flex items-start justify-between gap-4 border-b border-parchment pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#526553]">Personal tailoring</p>
                <h2 className="mt-2 font-serif text-3xl text-[#292b25]" id="concierge-title">Custom Fit / Concierge</h2>
                <p className="mt-2 text-sm text-taupe">Share your fit details and our team will contact you about {product.name}.</p>
              </div>
              <button
                aria-label="Close custom fit form"
                className="p-2 text-[#625f57]"
                onClick={() => setConciergeOpen(false)}
                type="button"
              >
                <FiX aria-hidden="true" size={20} />
              </button>
            </div>

            {conciergeStatus === 'succeeded' ? (
              <div className="py-8" role="status">
                <h3 className="font-serif text-2xl text-[#292b25]">Request received</h3>
                <p className="mt-3 text-sm leading-6 text-taupe">Thank you. Our concierge team will contact you to discuss measurements, fit, and next steps.</p>
                <button className="app-primary-button mt-6 px-6" onClick={() => setConciergeOpen(false)} type="button">Done</button>
              </div>
            ) : !user ? (
              <div className="py-8">
                <h3 className="font-serif text-2xl text-[#292b25]">Sign in to start a request</h3>
                <p className="mt-3 text-sm leading-6 text-taupe">Custom fit requests are saved to your account so you can track each step from your profile.</p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <Link
                    className="app-primary-button px-6"
                    state={{ from: { pathname: `/products/${product._id}` } }}
                    to="/login"
                  >
                    Sign in
                  </Link>
                  <Link
                    className="self-center text-sm text-[#526553] underline"
                    state={{ from: { pathname: `/products/${product._id}` } }}
                    to="/register"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            ) : (
              <form className="mt-6 space-y-6" onSubmit={handleConciergeSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-medium text-[#625f57]">Name
                    <input autoComplete="name" className="mt-2 min-h-11 w-full border border-[#d9d6cd] bg-white px-3 text-sm" defaultValue={user?.name || ''} maxLength={100} name="name" required />
                  </label>
                  <label className="text-xs font-medium text-[#625f57]">Email
                    <input autoComplete="email" className="mt-2 min-h-11 w-full border border-[#d9d6cd] bg-white px-3 text-sm" defaultValue={user?.email || ''} name="email" required type="email" />
                  </label>
                  <label className="text-xs font-medium text-[#625f57]">Phone
                    <input autoComplete="tel" className="mt-2 min-h-11 w-full border border-[#d9d6cd] bg-white px-3 text-sm" maxLength={40} name="phone" required type="tel" />
                  </label>
                  {product.colors?.length > 0 && (
                    <label className="text-xs font-medium text-[#625f57]">Preferred color
                      <select className="mt-2 min-h-11 w-full border border-[#d9d6cd] bg-white px-3 text-sm" defaultValue={color} name="preferredColor">
                        {product.colors.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </label>
                  )}
                </div>

                <fieldset>
                  <legend className="font-serif text-xl text-[#292b25]">Measurements <span className="font-sans text-xs font-normal text-taupe">(cm or inches)</span></legend>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      ['height', 'Height'], ['bust', 'Bust / chest'], ['waist', 'Waist'],
                      ['hip', 'Hip'], ['shoulder', 'Shoulder'], ['sleeve', 'Sleeve length'],
                    ].map(([field, label]) => (
                      <label className="text-xs font-medium text-[#625f57]" key={field}>{label}
                        <input className="mt-2 min-h-11 w-full border border-[#d9d6cd] bg-white px-3 text-sm" maxLength={40} name={field} placeholder="Optional" />
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="block text-xs font-medium text-[#625f57]">Fit notes or questions
                  <textarea className="mt-2 w-full border border-[#d9d6cd] bg-white px-3 py-3 text-sm" maxLength={2000} name="fitDetails" placeholder="Tell us about your preferred fit, occasion, or any questions." rows={4} />
                </label>
                <p className="text-xs leading-5 text-taupe">Please provide at least one measurement or a fit note. Our team will follow up before any tailoring is confirmed.</p>
                {conciergeError && <p className="bg-[#f7ebe7] p-3 text-sm text-[#8b3c2d]" role="alert">{conciergeError}</p>}
                <div className="flex flex-col-reverse gap-3 border-t border-parchment pt-5 sm:flex-row sm:justify-end">
                  <button className="border border-parchment px-6 py-3 text-sm" onClick={() => setConciergeOpen(false)} type="button">Cancel</button>
                  <button className="app-primary-button px-6" disabled={conciergeStatus === 'loading'} type="submit">
                    {conciergeStatus === 'loading' ? 'Sending request...' : 'Request a consultation'}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </section>
  )
}

function ProductDetail() {
  const { productId } = useParams()
  return <ProductDetailContent key={productId} productId={productId} />
}

export default ProductDetail
