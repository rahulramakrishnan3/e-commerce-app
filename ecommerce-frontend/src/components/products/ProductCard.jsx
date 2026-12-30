import { Link, useNavigate } from 'react-router-dom'
import ImageCarousel from './ImageCarousel.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'

function ProductCard({ product }) {
  const navigate = useNavigate()
  const dispatchTimeline = product.stock > 0
    ? 'Ready to dispatch in 2–4 days'
    : 'Made to order · 3–4 weeks'

  return (
    <article className="group">
      <div className="relative">
        <ImageCarousel
          alt={product.name}
          className="aspect-[4/5] border border-parchment"
          images={product.images || []}
          onImageActivate={() => navigate(`/products/${product._id}`)}
        />
        {product.stock === 0 && (
          <span className="absolute left-3 top-3 border border-vermilion bg-ivory px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-vermilion">
            Made to order
          </span>
        )}
      </div>
      <div className="flex items-start justify-between gap-3 pt-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-zari">
            {product.category}
          </p>
          <Link
            className="mt-1 inline-block font-serif text-lg font-semibold leading-tight text-espresso hover:text-burgundy"
            to={`/products/${product._id}`}
          >
            {product.name}
          </Link>
          <p className="mt-2 text-xs leading-5 text-taupe">
            Pure natural silk • Artisan crafted
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-vermilion">
            {dispatchTimeline}
          </p>
        </div>
        <p className="shrink-0 pt-5 text-sm font-semibold text-espresso">
          {formatCurrency(product.price)}
        </p>
      </div>
    </article>
  )
}

export default ProductCard
