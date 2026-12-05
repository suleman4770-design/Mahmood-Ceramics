import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Heart, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { openWhatsApp } from '../config.js';
import ProductCard from '../components/ProductCard.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';

const categories = ['All products', 'Cups', 'Mugs', 'Teaware'];

export default function ShopPage({ products, storeLoading, favourites, onFavourite, settings, onlyFavourites = false }) {
  const [category, setCategory] = useState('All products');
  const [query, setQuery] = useState('');

  const visibleProducts = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return products.filter(product =>
      (onlyFavourites ? favourites.includes(product.id) : true) &&
      (category === 'All products' || product.category === category) &&
      (!clean || `${product.name} ${product.category} ${product.description || ''}`.toLowerCase().includes(clean))
    );
  }, [products, category, favourites, onlyFavourites, query]);

  const title = onlyFavourites ? (
    <>Pieces you<br /><em>keep close</em></>
  ) : (
    <>The collection,<br /><em>in its own time</em></>
  );

  return (
    <div className="page-shell shop-page">
      <section className="page-intro container-wide">
        <p className="section-kicker">
          {onlyFavourites ? 'Saved pieces' : 'The collection'}
        </p>
        <div className="page-intro-row">
          <div>
            <h1 className="page-title">{title}</h1>
          </div>
          <p>
            {onlyFavourites
              ? 'All the pieces you have saved in one place. Your favourites stay on this device.'
              : 'Little pieces of everyday life, shaped with intention and made to be reached for again and again.'}
          </p>
        </div>
      </section>

      <section className="shop-section container-wide">
        <div className="collection-toolbar">
          <div className="category-list" role="group" aria-label="Filter products by category">
            {!onlyFavourites &&
              categories.map(item => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setCategory(item)}
                  className={category === item ? 'selected' : ''}
                >
                  {item}
                </button>
              ))}
            {!onlyFavourites && <span className="filter-divider" />}
            {!onlyFavourites && (
              <Link to="/favorites" className="category-favorites-link">
                <Heart size={14} strokeWidth={1.5} /> Saved ({favourites.length})
              </Link>
            )}
            {onlyFavourites && (
              <span className="favorites-filter-note">
                <Heart size={14} strokeWidth={1.5} /> Your saved pieces
              </span>
            )}
          </div>
          <label className="collection-search">
            <Search size={15} strokeWidth={1.5} />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search collection"
              aria-label="Search products"
            />
            <span>{String(visibleProducts.length).padStart(2, '0')}</span>
          </label>
        </div>

        {storeLoading ? (
          <div className="product-grid" aria-label="Loading product collection">
            {Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} />)}
          </div>
        ) : visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                favourite={favourites.includes(product.id)}
                onFavourite={onFavourite}
              />
            ))}
          </div>
        ) : (
          <div className="empty-favourites">
            <h2 className="display-font">{onlyFavourites ? 'Nothing saved yet' : 'No pieces found'}</h2>
            <p>
              {onlyFavourites
                ? 'Select the heart on any piece to save it here.'
                : 'Try another search term or choose a different category.'}
            </p>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setCategory('All products');
                setQuery('');
              }}
            >
              Explore all pieces
            </button>
          </div>
        )}
        <p className="shop-footnote">
          Every piece carries subtle natural variations from firing.
        </p>
      </section>

      <section className="shop-enquiry-band">
        <div className="container-wide">
          <p className="section-kicker">Studio assistance</p>
          <h2>Let us find the<br /><em>right piece</em></h2>
          <button
            type="button"
            className="hero-button"
            onClick={() => openWhatsApp('Hello, I would like help choosing a piece.', settings.whatsappNumber)}
          >
            Ask the studio <ArrowUpRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </section>
    </div>
  );
}
