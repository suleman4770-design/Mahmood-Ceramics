import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Heart, Instagram, Menu, MessageCircle, X } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import ChatWidget from '../ChatWidget.jsx';
import FX from './FX.jsx';
import { openWhatsApp } from '../../config.js';

function Brand({ name, logoUrl }) {
  const label = name || 'Mahmood Ceramics';
  const initial = label.trim().charAt(0).toUpperCase() || 'M';
  return (
    <span className="brand-lockup">
      <span className="brand-symbol">
        {logoUrl ? <img src={logoUrl} alt={`${label} logo`} /> : initial}
      </span>
      <span>{label}</span>
    </span>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.12c-.24.68-1.42 1.3-1.96 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.08.92 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.31-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.07.13.07.73-.17 1.41z" />
    </svg>
  );
}

export default function SiteLayout({ settings, favouritesCount = 0 }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const brandName = settings.brandName || 'Mahmood Ceramics';
  const isMeetingPage = location.pathname === '/book-meeting';

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/shop', label: 'Products' },
    { to: '/our-story', label: 'Our story' },
    { to: '/privacy-policy', label: 'Privacy policy' }
  ];

  return (
    <div className="site-shell">
      <FX />
      <div className="announcement-strip">
        {settings.announcementText || 'Small-batch ceramics · Made with intention · Designed for everyday'}
      </div>

      <header className="site-header">
        <div className="container-wide site-header-inner">
          <Link to="/" className="brand-home" aria-label={`${brandName} home`}>
            <Brand name={brandName} logoUrl={settings.logoUrl} />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? 'active' : ''}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <NavLink
              to="/favorites"
              className={({ isActive }) => `header-icon ${isActive ? 'active' : ''}`}
              aria-label={`Favourites (${favouritesCount})`}
            >
              <Heart size={18} strokeWidth={1.5} />
              {favouritesCount > 0 && <span className="count-bubble">{favouritesCount}</span>}
            </NavLink>
            <Link to="/book-meeting#meeting-form" className="header-visit">
              Plan a visit <ArrowUpRight size={16} strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileOpen(value => !value)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} end={item.end}>
                {item.label}
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </NavLink>
            ))}
            <NavLink to="/favorites">
              Saved pieces <Heart size={16} strokeWidth={1.5} />
            </NavLink>
            <NavLink to="/book-meeting#meeting-form">
              Plan a visit <ArrowUpRight size={16} strokeWidth={1.5} />
            </NavLink>
          </nav>
        )}
      </header>

      <main><Outlet /></main>

      <footer className="site-footer">
        <div className="container-wide">
          <div className="footer-main">
            <div className="footer-brand">
              <Link to="/" className="brand-home footer-brand-link">
                <Brand name={brandName} logoUrl={settings.logoUrl} />
              </Link>
              <p>Objects for the everyday rituals that make a place feel like home.</p>
              <div className="footer-social">
                <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                  <Instagram size={16} strokeWidth={1.5} />
                </a>
                {!isMeetingPage && (
                  <button
                    type="button"
                    onClick={() => openWhatsApp('Hello, I would like to speak with the studio.', settings.whatsappNumber)}
                    aria-label="WhatsApp the studio"
                  >
                    <MessageCircle size={16} strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>
            <div className="footer-column">
              <p>Explore</p>
              <Link to="/shop">Shop products</Link>
              <Link to="/our-story">Our story</Link>
              <Link to="/book-meeting#meeting-form">Book a meeting</Link>
              <Link to="/favorites">Saved pieces</Link>
            </div>
            <div className="footer-column">
              <p>Studio</p>
              {!isMeetingPage && (
                <button
                  type="button"
                  onClick={() => openWhatsApp('Hello, I would like to speak with the studio.', settings.whatsappNumber)}
                >
                  WhatsApp the studio
                </button>
              )}
              <a href={`mailto:${settings.contactEmail || 'hello@example.com'}`}>
                {settings.contactEmail || 'hello@example.com'}
              </a>
              <Link to="/admin">Admin access</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {brandName} · Made with intention</span>
            <div className="footer-legal-links">
              <Link to="/privacy-policy">Privacy policy</Link>
              <span>Form, function, feeling</span>
            </div>
          </div>
        </div>
      </footer>

      <div className="floating-dock">
        <ChatWidget brandName={brandName} />
        {!isMeetingPage && (
          <button
            type="button"
            onClick={() => openWhatsApp('Hello, I would like to know more about your products.', settings.whatsappNumber)}
            className="whatsapp-float"
            aria-label="Contact us on WhatsApp"
            title="Chat on WhatsApp"
          >
            <WhatsAppIcon />
          </button>
        )}
      </div>
    </div>
  );
}
