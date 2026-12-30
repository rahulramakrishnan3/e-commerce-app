import { useEffect, useState } from 'react'
import { FiMinus, FiPlus } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { addItem, selectCartItems } from '../redux/slices/cartSlice.js'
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
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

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
  const updateQuantity = (delta) => {
    setQuantity((current) =>
      Math.min(remainingStock, Math.max(1, current + delta)),
    )
  }

  const handleAddToBag = () => {
    dispatch(addItem({ product, quantity, size, color }))
    setAdded(true)
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16">
      <div className="aspect-[4/5] overflow-hidden border border-parchment bg-champagne dark:border-plum-border dark:bg-plum-charcoal">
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
        <p className="mt-5 text-xl font-semibold text-espresso dark:text-warm-pearl">{formatCurrency(product.price)}</p>
        <p className="mt-3 text-sm text-taupe dark:text-ash-gold">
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
              <option value="Custom Measurements">Custom Measurements</option>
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

        <div className="mt-8 grid max-w-sm gap-3 sm:grid-cols-2">
          <button
            className="app-primary-button px-5"
            disabled={remainingStock < 1}
            onClick={handleAddToBag}
            type="button"
          >
            {remainingStock < 1 ? 'Unavailable' : 'Add to Bag'}
          </button>
          <button
            className="app-primary-button px-5"
            type="button"
          >
            Custom Fit / Concierge
          </button>
        </div>
        <div className="mt-8 max-w-sm border-y border-parchment dark:border-plum-border">
          <details className="border-b border-parchment py-4 dark:border-plum-border">
            <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest">Fabric &amp; Care</summary>
            <p className="mt-3 text-sm leading-6 text-taupe dark:text-ash-gold">Natural silk with hand-finished Zari detailing. Dry clean only and store folded in muslin.</p>
          </details>
          <details className="py-4">
            <summary className="cursor-pointer text-sm font-semibold uppercase tracking-widest">Shipping &amp; Tailoring</summary>
            <p className="mt-3 text-sm leading-6 text-taupe dark:text-ash-gold">Complimentary insured delivery. Custom blouse stitching may require 3–4 weeks.</p>
          </details>
        </div>
        {added && (
          <p aria-live="polite" className="mt-4 text-sm text-[#526553]">
            Added to your bag.{' '}
            <Link className="underline underline-offset-4" to="/cart">
              View bag
            </Link>
          </p>
        )}
      </div>
      <div className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 gap-2 border-t border-parchment bg-ivory p-3 dark:border-plum-border dark:bg-velvet sm:hidden">
        <button
          className="app-primary-button"
          disabled={remainingStock < 1}
          onClick={handleAddToBag}
          type="button"
        >
          Add to Bag
        </button>
        <button
          className="app-primary-button"
          type="button"
        >
          Custom Fit
        </button>
      </div>
    </section>
  )
}

function ProductDetail() {
  const { productId } = useParams()
  return <ProductDetailContent key={productId} productId={productId} />
}

export default ProductDetail
