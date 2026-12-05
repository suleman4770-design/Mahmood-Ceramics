import React from 'react';
import ShopPage from './ShopPage.jsx';

/** Dedicated route component for the visitor's saved pieces. */
export default function FavoritesPage(props) {
  return <ShopPage {...props} onlyFavourites />;
}
