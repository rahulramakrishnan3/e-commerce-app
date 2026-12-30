import { useRef, useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

function ImageCarousel({ images = [], alt, className = '', imageClassName = '', onImageActivate }) {
  const viewportRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const hasMultipleImages = images.length > 1

  const goToImage = (nextIndex) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const boundedIndex = Math.max(0, Math.min(nextIndex, images.length - 1))
    viewport.scrollTo({ left: boundedIndex * viewport.clientWidth, behavior: 'smooth' })
    setActiveIndex(boundedIndex)
  }

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' && onImageActivate) {
      event.preventDefault()
      onImageActivate()
      return
    }
    if (!hasMultipleImages) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goToImage(activeIndex - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goToImage(activeIndex + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goToImage(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goToImage(images.length - 1)
    }
  }

  if (images.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-champagne px-8 text-center font-serif text-3xl text-taupe ${className}`}
        onClick={onImageActivate}
        onKeyDown={(event) => {
          if (event.key === 'Enter') onImageActivate?.()
        }}
        role={onImageActivate ? 'link' : undefined}
        tabIndex={onImageActivate ? 0 : undefined}
      >
        Knit &amp; Thread
      </div>
    )
  }

  return (
    <div
      aria-label={`${alt} image gallery`}
      aria-roledescription="carousel"
      className={`group/carousel relative overflow-hidden bg-champagne ${className}`}
      onKeyDown={handleKeyDown}
      role="region"
      tabIndex={hasMultipleImages || onImageActivate ? 0 : undefined}
    >
      <div
        className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onClick={onImageActivate}
        onScroll={(event) => {
          const viewport = event.currentTarget
          if (viewport.clientWidth > 0) {
            setActiveIndex(Math.round(viewport.scrollLeft / viewport.clientWidth))
          }
        }}
        ref={viewportRef}
      >
        {images.map((image, index) => (
          <img
            alt={`${alt}, image ${index + 1} of ${images.length}`}
            className={`h-full w-full shrink-0 snap-center object-cover ${imageClassName}`}
            decoding="async"
            key={`${image}-${index}`}
            loading={index === 0 ? 'eager' : 'lazy'}
            src={image}
            draggable="false"
          />
        ))}
      </div>

      {hasMultipleImages && (
        <>
          <button
            aria-label="Previous product image"
            className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-parchment bg-ivory/90 text-espresso shadow-sm transition-opacity hover:bg-white disabled:opacity-40 sm:opacity-0 sm:group-hover/carousel:opacity-100 sm:group-focus-within/carousel:opacity-100"
            disabled={activeIndex === 0}
            onClick={(event) => {
              event.stopPropagation()
              goToImage(activeIndex - 1)
            }}
            type="button"
          >
            <FiChevronLeft aria-hidden="true" size={18} />
          </button>
          <button
            aria-label="Next product image"
            className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-parchment bg-ivory/90 text-espresso shadow-sm transition-opacity hover:bg-white disabled:opacity-40 sm:opacity-0 sm:group-hover/carousel:opacity-100 sm:group-focus-within/carousel:opacity-100"
            disabled={activeIndex === images.length - 1}
            onClick={(event) => {
              event.stopPropagation()
              goToImage(activeIndex + 1)
            }}
            type="button"
          >
            <FiChevronRight aria-hidden="true" size={18} />
          </button>
          <div aria-label={`Image ${activeIndex + 1} of ${images.length}`} className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-espresso/45 px-2.5 py-2" role="group">
            {images.map((image, index) => (
              <button
                aria-current={activeIndex === index ? 'true' : undefined}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                className={`h-2 rounded-full transition-all ${activeIndex === index ? 'w-5 bg-white' : 'w-2 bg-white/65 hover:bg-white'}`}
                key={`${image}-dot-${index}`}
                onClick={(event) => {
                  event.stopPropagation()
                  goToImage(index)
                }}
                type="button"
              />
            ))}
          </div>
          <span aria-live="polite" className="sr-only">Image {activeIndex + 1} of {images.length}</span>
        </>
      )}
    </div>
  )
}

export default ImageCarousel
