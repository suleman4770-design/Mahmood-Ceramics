import React from 'react';

export default function SkeletonCard() {
  return <article className="skeleton-card" aria-hidden="true">
    <div className="skeleton-product-image skeleton-shimmer" />
    <div className="skeleton-lines"><span className="skeleton-line skeleton-title"/><span className="skeleton-line skeleton-copy"/></div>
  </article>;
}
