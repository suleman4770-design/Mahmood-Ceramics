import React from 'react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductGallery, { productImages } from './ProductGallery.jsx';

export default function ProductCard({ product, favourite, onFavourite }) {
  const detailUrl = `/product/${product.id}`;

  return (
    <article className="product-card">
      <div className="product-card-art">
        <ProductGallery images={productImages(product)} alt={product.name} variant="card" to={detailUrl} />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <button
          type="button"
          className={`product-heart ${favourite ? 'is-favourite' : ''}`}
          onClick={() => onFavourite(product.id)}
          aria-label={favourite ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
          aria-pressed={favourite}
        >
          <Heart size={16} strokeWidth={1.5} fill={favourite ? 'currentColor' : 'none'} />
        </button>
        <Link to={detailUrl} className="product-discover" tabIndex={-1} aria-hidden="true">
          <span>View piece</span>
          <ArrowUpRight size={15} strokeWidth={1.5} />
        </Link>
      </div>
      <Link to={detailUrl} className="product-card-copy">
        <p className="product-card-name">{product.name}</p>
        <p className="product-card-detail">{product.category} <span>·</span> {product.dimensions}</p>
      </Link>
    </article>
  );
}
