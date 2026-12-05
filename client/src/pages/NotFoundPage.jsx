import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage({ brandName = 'Mahmood Ceramics' }) {
  return (
    <main className="not-found-shell">
      <Link to="/" className="not-found-brand">
        <span className="brand-symbol">M</span>
        <span>{brandName}</span>
      </Link>
      <div className="not-found-content">
        <p className="not-found-kicker">Error · 404</p>
        <h1>Oh, this<br /><em>is a detour</em></h1>
        <p>The page you were looking for is not here. Return to the collection and studio pages.</p>
        <Link to="/" className="not-found-button">
          <ArrowLeft size={16} strokeWidth={1.5} /> Back to the homepage <ArrowUpRight size={16} strokeWidth={1.5} />
        </Link>
        <span className="not-found-code">Page not found · {brandName} Studio</span>
      </div>
    </main>
  );
}
