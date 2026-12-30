import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency.js'

function ProductCard({ product }) {
  const image = product.images?.[0]
  const dispatchTimeline = product.stock > 0
    ? 'Ready to dispatch in 2–4 days'
    : 'Made to order · 3–4 weeks'

  return (
    <article className="group">
      <Link
        aria-label={`View ${product.name}`}
        className="relative block aspect-[4/5] overflow-hidden border border-parchment bg-champagne dark:border-plum-border dark:bg-plum-charcoal"
        to={`/products/${product._id}`}
      >
        {image ? (
          <img
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            loading="lazy"
            src={image}
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full items-center justify-center bg-champagne px-8 text-center font-serif text-3xl text-taupe dark:bg-plum-charcoal dark:text-ash-gold"
          >
            Knit &amp; Thread
          </div>
        )}
        {product.stock === 0 && (
          <span className="absolute left-3 top-3 border border-vermilion bg-ivory px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-vermilion dark:bg-velvet">
            Made to order
          </span>
        )}
      </Link>
      <div className="flex items-start justify-between gap-3 pt-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-zari">
            {product.category}
          </p>
          <Link
            className="mt-1 inline-block font-serif text-lg font-semibold leading-tight text-espresso hover:text-burgundy dark:text-warm-pearl dark:hover:text-brushed-gold"
            to={`/products/${product._id}`}
          >
            {product.name}
          </Link>
          <p className="mt-2 text-xs leading-5 text-taupe dark:text-ash-gold">
            Pure natural silk • Artisan crafted
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-vermilion">
            {dispatchTimeline}
          </p>
        </div>
        <p className="shrink-0 pt-5 text-sm font-semibold text-espresso dark:text-warm-pearl">
          {formatCurrency(product.price)}
        </p>
      </div>
    </article>
  )
}

export default ProductCard
