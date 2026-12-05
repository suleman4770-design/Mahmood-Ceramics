import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ModelStage from './ModelStage.jsx';

const FALLBACK = '/images/cup.svg';

// Main photo first, then any extra photos. Always at least one image.
export function productImages(product) {
  const list = [product?.image, ...(Array.isArray(product?.images) ? product.images : [])].filter(Boolean);
  const unique = [...new Set(list)];
  return unique.length ? unique : [FALLBACK];
}

/**
 * Swipeable photo strip with minimal prev/next arrows.
 * - variant "card":   photos only, each photo links to `to`.
 * - variant "detail": optional 3D model as the first slide, then photos.
 */
export default function ProductGallery({ images, model = '', alt, variant = 'card', to, eager = false }) {
  const trackRef = useRef(null);
  const frame = useRef(0);
  const [index, setIndex] = useState(0);

  const slides = [];
  if (variant === 'detail' && model) slides.push({ type: 'model', key: `m-${model}` });
  images.forEach((src, i) => slides.push({ type: 'image', src, key: `i-${i}-${src}` }));
  const count = slides.length;
  const posterSrc = images[0] || FALLBACK;

  const sync = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = trackRef.current;
      if (!el || !el.clientWidth) return;
      setIndex(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth))));
    });
  }, [count]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => { // start at the first slide when the product changes
    const el = trackRef.current;
    if (el) el.scrollLeft = 0;
    setIndex(0);
  }, [images.join('|'), model]);

  function go(delta, event) {
    event?.preventDefault();
    event?.stopPropagation();
    const el = trackRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(count - 1, index + delta));
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    setIndex(next);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowRight') go(1, event);
    else if (event.key === 'ArrowLeft') go(-1, event);
  }

  return (
    <div className={`gallery gallery-${variant}`} data-count={count}>
      <div
        ref={trackRef}
        className="gallery-track"
        onScroll={count > 1 ? sync : undefined}
        onKeyDown={count > 1 ? onKeyDown : undefined}
        tabIndex={count > 1 ? 0 : undefined}
        role={count > 1 ? 'group' : undefined}
        aria-roledescription={count > 1 ? 'carousel' : undefined}
        aria-label={count > 1 ? `${alt} photos` : undefined}
      >
        {slides.map((slide, i) => {
          if (slide.type === 'model') {
            return (
              <div className="gallery-slide gallery-slide-model" key={slide.key} aria-hidden={index !== i}>
                <ModelStage src={model} poster={posterSrc} alt={`Interactive 3D view of ${alt}`} variant="detail" />
              </div>
            );
          }
          const photo = (
            <img
              src={slide.src}
              alt={i === 0 || count === 1 ? alt : `${alt}, photo ${i + 1}`}
              width="720"
              height="837"
              loading={eager && i === 0 ? 'eager' : 'lazy'}
              fetchPriority={eager && i === 0 ? 'high' : undefined}
              decoding="async"
              draggable="false"
            />
          );
          return to ? (
            <Link to={to} className="gallery-slide" key={slide.key} aria-label={`View ${alt}`} tabIndex={i === index ? 0 : -1}>{photo}</Link>
          ) : (
            <div className="gallery-slide" key={slide.key}>{photo}</div>
          );
        })}
      </div>

      {count > 1 && index > 0 && (
        <button type="button" className="gallery-arrow gallery-prev" onClick={event => go(-1, event)} aria-label="Previous photo">
          <ChevronLeft size={16} strokeWidth={1.75} />
        </button>
      )}
      {count > 1 && index < count - 1 && (
        <button type="button" className="gallery-arrow gallery-next" onClick={event => go(1, event)} aria-label="Next photo">
          <ChevronRight size={16} strokeWidth={1.75} />
        </button>
      )}
      {count > 1 && variant === 'detail' && (
        <span className="gallery-count" aria-live="polite">{index + 1} / {count}</span>
      )}
    </div>
  );
}
