import React from 'react';
import { ArrowLeft, ArrowUpRight, Heart, MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { openWhatsApp } from '../config.js';
import ProductCard from '../components/ProductCard.jsx';
import ProductGallery, { productImages } from '../components/ProductGallery.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';

export default function ProductDetailPage({ products, storeLoading, favourites, onFavourite, settings }) {
  const { id } = useParams();
  const brandName = settings.brandName || 'Mahmood Ceramics';
  const product = products.find(item => item.id === id);

  if (storeLoading && !product) {
    return (
      <div className="page-shell product-detail-page container-wide">
        <div className="product-detail-breadcrumb">
          <Link to="/shop" className="text-link">
            <ArrowLeft size={15} strokeWidth={1.5} /> Back to products
          </Link>
        </div>
        <div className="product-detail-layout">
          <div className="skeleton-product-image skeleton-shimmer skeleton-detail-media" />
          <div className="skeleton-detail-copy">
            <span className="skeleton-line skeleton-short" />
            <span className="skeleton-line skeleton-title skeleton-tall" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-copy" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-shell product-detail-page container-wide">
        <div className="empty-favourites">
          <h1 className="display-font">Piece not found</h1>
          <p>This product may have been removed or the link is no longer active.</p>
          <Link to="/shop" className="btn-primary">
            <ArrowLeft size={15} strokeWidth={1.5} /> Browse all products
          </Link>
        </div>
      </div>
    );
  }

  const isFavourite = favourites.includes(product.id);
  const sameCategory = products.filter(item => item.id !== product.id && item.category === product.category);
  const others = products.filter(item => item.id !== product.id && item.category !== product.category);
  const related = [...sameCategory, ...others].slice(0, 3);
  const hasSameCategory = sameCategory.length > 0;

  return (
    <div className="page-shell product-detail-page">
      <section className="container-wide product-detail-section">
        <div className="product-detail-breadcrumb">
          <Link to="/shop" className="text-link">
            <ArrowLeft size={15} strokeWidth={1.5} /> Back to products
          </Link>
          <span className="mono-meta">{product.category}</span>
        </div>

        <div className="product-detail-layout">
          <div className="product-detail-media">
            <ProductGallery
              images={productImages(product)}
              model={product.model || ''}
              alt={product.name}
              variant="detail"
              eager
            />
            {product.tag && (
              <span className="product-detail-tag">{product.tag}</span>
            )}
            <button
              type="button"
              className={`product-heart ${isFavourite ? 'is-favourite' : ''}`}
              onClick={() => onFavourite(product.id)}
              aria-label={isFavourite ? `Remove ${product.name} from favourites` : `Save ${product.name} to favourites`}
              aria-pressed={isFavourite}
            >
              <Heart size={16} strokeWidth={1.5} fill={isFavourite ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="product-detail-info">
            <p className="section-kicker">{product.category} · {brandName}</p>
            <h1 className="product-detail-title">{product.name}</h1>
            <p className="product-detail-description">
              {product.description || 'Thoughtfully crafted ceramic piece designed for everyday rituals.'}
            </p>

            <div className="product-specs">
              <div className="dimensions-spec">
                <span>Dimensions</span>
                <div className="product-dimension-value">
                  <strong className="tabular">{product.dimensions || 'Please enquire'}</strong>
                  <small className="product-sample-note">Illustrative sample only — confirm exact measurements with the physical item.</small>
                </div>
              </div>
              <div>
                <span>Material</span>
                <strong>{product.material || 'Stoneware ceramic'}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{product.category}</strong>
              </div>
              {product.tag && (
                <div>
                  <span>Edition</span>
                  <strong>{product.tag}</strong>
                </div>
              )}
            </div>

            <div className="product-detail-actions">
              <button
                type="button"
                className="btn-primary product-detail-cta"
                onClick={() => openWhatsApp(`Hello ${brandName}, I would like to know more about ${product.name}.`, settings.whatsappNumber)}
              >
                <MessageCircle size={16} strokeWidth={1.5} /> Enquire on WhatsApp <ArrowUpRight size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onFavourite(product.id)}
                aria-pressed={isFavourite}
              >
                <Heart size={16} strokeWidth={1.5} fill={isFavourite ? 'currentColor' : 'none'} />
                <span>{isFavourite ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="product-detail-studio-note">
              <p>Want to see this piece in person or discuss a custom batch?</p>
              <Link to="/book-meeting#meeting-form" className="text-link">
                Book a studio meeting <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="related-products-section">
          <div className="container-wide">
            <div className="section-heading-row">
              <div>
                <p className="section-kicker">{hasSameCategory ? `More in ${product.category}` : 'From the collection'}</p>
                <h2 className="section-heading">Related <em>products</em></h2>
              </div>
              <Link to="/shop" className="text-link">
                View all products <ArrowUpRight size={15} strokeWidth={1.5} />
              </Link>
            </div>
            {storeLoading ? (
              <div className="product-grid">
                {[1, 2, 3].map(item => <SkeletonCard key={item} />)}
              </div>
            ) : (
              <div className="product-grid">
                {related.map(item => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    favourite={favourites.includes(item.id)}
                    onFavourite={onFavourite}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
