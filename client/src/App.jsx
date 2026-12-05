import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import SiteLayout from './components/site/SiteLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import ShopPage from './pages/ShopPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Rarely visited pages (and the whole admin) are loaded on demand to keep the first load small.
const AdminPanel = lazy(() => import('./components/AdminPanel.jsx'));
const OurStoryPage = lazy(() => import('./pages/OurStoryPage.jsx'));
const MeetingPage = lazy(() => import('./pages/MeetingPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'));
import { demoProducts } from './data.js';
import { BRAND_NAME } from './config.js';

const defaultSettings = {
  brandName: BRAND_NAME,
  logoUrl: '',
  whatsappNumber: '',
  announcementText: 'Handcrafted in Gujrat · Premium ceramics · Made to be treasured',
  heroTitle: 'A little warmth, in every little thing.',
  heroDescription: 'Thoughtful ceramic pieces with soft silhouettes, tactile finishes and a place in the moments you return to.',
  storyTitle: 'Good things take a little time.',
  storyText: 'We believe the objects we reach for every day deserve thought. Our studio brings together honest materials, quiet forms and a love for the rituals that make a place feel like home.',
  contactEmail: 'hello@example.com',
  seoTitle: 'Mahmood Ceramics — Handcrafted ceramics, Gujrat',
  seoDescription: 'Thoughtful ceramic cups, mugs and teaware made for everyday rituals.',
  heroSlides: []
};

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState(demoProducts);
  const [storeLoading, setStoreLoading] = useState(true);
  const [favourites, setFavourites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('forma_favourites') || '[]'); }
    catch { return []; }
  });
  const [settings, setSettings] = useState(defaultSettings);

  async function refreshStorefront() {
    try {
      const [productsResponse, settingsResponse] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/settings', { cache: 'no-store' })
      ]);
      if (productsResponse.ok) {
        const data = await productsResponse.json();
        if (Array.isArray(data.products)) setProducts(data.products);
      }
      if (settingsResponse.ok) {
        const data = await settingsResponse.json();
        setSettings(current => ({ ...current, ...data }));
        if (data.seoTitle) document.title = data.seoTitle;
        if (data.seoDescription) {
          const meta = document.querySelector('meta[name="description"]');
          if (meta) meta.setAttribute('content', data.seoDescription);
        }
      }
    } catch {
      // Keep the last valid storefront data when the API is temporarily unavailable.
    } finally {
      setStoreLoading(false);
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    refreshStorefront();
    const interval = window.setInterval(() => { if (!document.hidden) refreshStorefront(); }, 60000);
    const handleFocus = () => refreshStorefront();
    window.addEventListener('focus', handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    try { localStorage.setItem('forma_favourites', JSON.stringify(favourites)); }
    catch { /* Browser storage may be unavailable in private browsing. */ }
  }, [favourites]);

  useEffect(() => {
    const brand = settings.brandName || BRAND_NAME;
    const pageTitles = {
      '/': settings.seoTitle || `${brand} — Ceramic objects for everyday rituals`,
      '/shop': `The Collection · ${brand}`,
      '/our-story': `Our Story · ${brand}`,
      '/book-meeting': `Book a Meeting · ${brand}`,
      '/favorites': `Saved Pieces · ${brand}`,
      '/privacy-policy': `Privacy Policy · ${brand}`,
      '/admin': `Studio Control · ${brand}`,
      '/admin/products': `Manage Products · ${brand}`,
      '/admin/settings': `Website Settings · ${brand}`,
      '/admin/meetings': `Meeting Requests · ${brand}`
    };
    document.title = pageTitles[location.pathname] || `Page not found · ${brand}`;
  }, [location.pathname, settings.brandName, settings.seoTitle]);

  function toggleFavourite(id) {
    setFavourites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }

  function handleProductsChange(nextProducts) {
    setProducts(Array.isArray(nextProducts) ? nextProducts : []);
  }

  function handleSettingsChange(nextSettings) {
    setSettings(current => ({ ...current, ...nextSettings }));
    if (nextSettings.seoDescription) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', nextSettings.seoDescription);
    }
  }

  async function exitAdmin() {
    await refreshStorefront();
    navigate('/');
  }

  const shopProps = { products, storeLoading, favourites, onFavourite: toggleFavourite, settings };

  return <Routes>
    <Route element={<SiteLayout settings={settings} favouritesCount={favourites.length}/> }>
      <Route index element={<HomePage products={products} storeLoading={storeLoading} settings={settings} favourites={favourites} onFavourite={toggleFavourite}/>}/>
      <Route path="shop" element={<ShopPage {...shopProps}/>}/>
      <Route path="product/:id" element={<ProductDetailPage {...shopProps}/>}/>
      <Route path="our-story" element={<OurStoryPage settings={settings}/>}/>
      <Route path="book-meeting" element={<MeetingPage settings={settings}/>}/>
      <Route path="favorites" element={<FavoritesPage {...shopProps}/>}/>
      <Route path="privacy-policy" element={<PrivacyPolicyPage settings={settings}/>}/>
    </Route>
    <Route path="/admin/*" element={<AdminPanel onExit={exitAdmin} onProductsChange={handleProductsChange} onSettingsChange={handleSettingsChange}/>}/>
    <Route path="*" element={<NotFoundPage brandName={settings.brandName || BRAND_NAME}/>}/>
  </Routes>;
}

export default function App() {
  return <BrowserRouter><Suspense fallback={<div className="route-loading" aria-busy="true" />}><AppRoutes/></Suspense></BrowserRouter>;
}
