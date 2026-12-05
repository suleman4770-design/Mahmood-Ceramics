import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Coffee, Compass, Layers, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import ModelStage from '../components/ModelStage.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';

const defaultSlides = [
  {
    eyebrow: 'Crafted for everyday rituals',
    title: 'A little warmth, in every little thing',
    body: 'Thoughtful ceramic pieces with soft silhouettes, tactile finishes, and a place in the moments you return to.',
    image: '/images/cup.svg',
    model: '/models/cup.glb',
    cta: 'Book a meeting',
    note: 'Made to be held'
  },
  {
    eyebrow: 'Slow starts and long conversations',
    title: 'Make a moment of the ordinary',
    body: 'Sculptural cups and mugs, shaped to feel balanced in your hands and quiet on your table.',
    image: '/images/mug.svg',
    model: '/models/mug.glb',
    cta: 'Find your favourite',
    note: 'A softer morning'
  },
  {
    eyebrow: 'A table is better when shared',
    title: 'Gather around something lasting',
    body: 'Considered teaware for familiar faces, afternoon light, and conversations that take their time.',
    image: '/images/teapot.svg',
    model: '/models/teapot.glb',
    cta: 'Discover teaware',
    note: 'Pour another cup'
  }
];

export default function HomePage({ products, storeLoading, settings, favourites, onFavourite }) {
  const [slide, setSlide] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const interactionUntilRef = useRef(0);

  const custom3dSlides = Array.isArray(settings.heroSlides)
    ? settings.heroSlides.filter(item => Boolean(item?.model && String(item.model).trim()))
    : [];
  const hasCustomSlides = custom3dSlides.length > 0;
  const slides = hasCustomSlides ? custom3dSlides : defaultSlides;
  const safeIndex = slide < slides.length ? slide : 0;
  const active = slides[safeIndex];
  const primarySlide = slides[0];
  const featured = products.slice(0, 3);

  // Keep hero copy consistent across all 3D object/image transitions.
  const eyebrow = primarySlide?.eyebrow || 'Crafted for everyday rituals';
  const rawTitle = !hasCustomSlides
    ? (settings.heroTitle || primarySlide.title)
    : (primarySlide.title || settings.heroTitle || defaultSlides[0].title);
  const title = rawTitle.replace(/\.$/, '');
  const description = !hasCustomSlides
    ? (settings.heroDescription || primarySlide.body)
    : (primarySlide.body || settings.heroDescription || '');
  const ctaLabel = 'Book a meeting';

  function markInteracting() {
    interactionUntilRef.current = Date.now() + 8000;
  }

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      if (isHovering || isFocused || Date.now() < interactionUntilRef.current) return;
      setSlide(current => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length, isHovering, isFocused]);

  return (
    <>
      <section className="hero-section">
        <div className="hero-grid container-wide">
          <div className="hero-copy">
            <p className="section-kicker">{eyebrow}</p>
            <h1 className="hero-title">
              {title.split(',').length > 1 ? (
                <>
                  {title.split(',')[0]},<br />
                  <em>{title.split(',').slice(1).join(',').trim()}</em>
                </>
              ) : (
                <>
                  {title.split(' ').slice(0, -2).join(' ')} <em>{title.split(' ').slice(-2).join(' ')}</em>
                </>
              )}
            </h1>
            <p className="hero-description">{description}</p>
            <div className="hero-actions">
              <Link to="/book-meeting#meeting-form" className="hero-button">
                {ctaLabel} <ArrowUpRight size={16} strokeWidth={1.5} />
              </Link>
              <Link to="/our-story" className="hero-secondary">
                About the studio <ArrowDown size={15} strokeWidth={1.5} />
              </Link>
            </div>
            <div className="hero-trust"><span>Handcrafted in Gujrat</span><span>Hand-finished glaze</span><span>Order on WhatsApp</span></div>
            {slides.length > 1 && (
              <div className="hero-bottomline">
                <div className="hero-pagination">
                  {slides.map((item, index) => (
                    <button
                      type="button"
                      key={`${item.title || 'slide'}-${index}`}
                      onClick={() => {
                        markInteracting();
                        setSlide(index);
                      }}
                      className={safeIndex === index ? 'is-active' : ''}
                      aria-label={`Show hero slide ${index + 1}`}
                      aria-current={safeIndex === index}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="hero-art-wrap"
            onPointerEnter={() => setIsHovering(true)}
            onPointerLeave={() => setIsHovering(false)}
            onPointerDown={markInteracting}
            onTouchStart={markInteracting}
            onWheel={markInteracting}
            onFocusCapture={() => setIsFocused(true)}
            onBlurCapture={() => setIsFocused(false)}
          >
            <div className="hero-art-index">
              <span>{settings.brandName || 'Mahmood Ceramics'}</span>
              <span>Interactive 3D</span>
            </div>
            <div className="hero-model-stage">
              {slides.map((item, index) => {
                const isActive = safeIndex === index;
                return (
                  <div
                    key={`${item.model}-${index}`}
                    className={`hero-model-slide ${isActive ? 'is-active' : ''}`}
                    aria-hidden={!isActive}
                  >
                    {isActive && (
                      <ModelStage
                        key={item.model}
                        src={item.model}
                        alt={`Interactive 3D view: ${active.note || 'ceramic piece'}`}
                        variant="hero"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="hero-art-footer">
              <div className="hero-art-caption">
                <b>{active.note || 'Made to be held'}</b>
                <small>Small-batch stoneware</small>
              </div>
              {slides.length > 1 && (
                <div className="hero-art-controls">
                  <div className="hero-art-arrows">
                    <button
                      type="button"
                      onClick={() => {
                        markInteracting();
                        setSlide(current => (current + slides.length - 1) % slides.length);
                      }}
                      aria-label="Previous slide"
                    >
                      <ArrowLeft size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        markInteracting();
                        setSlide(current => (current + 1) % slides.length);
                      }}
                      aria-label="Next slide"
                    >
                      <ArrowRight size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="gold-marquee" aria-hidden="true"><div>{[0,1].map(k => ['Handcrafted','Gujrat','Stoneware','Teaware','Dinner sets','Made to last'].map(w => <span key={k+w}>{w} ✦</span>))}</div></div>

      <section className="value-strip">
        <div className="container-wide value-grid">
          <div className="value-item">
            <span className="value-mark"><Compass size={16} strokeWidth={1.5} /></span>
            <div><b>Thoughtful by design</b><small>Simple, lasting forms</small></div>
          </div>
          <div className="value-item">
            <span className="value-mark"><Layers size={16} strokeWidth={1.5} /></span>
            <div><b>Small-batch pieces</b><small>Finished by hand</small></div>
          </div>
          <div className="value-item">
            <span className="value-mark"><Coffee size={16} strokeWidth={1.5} /></span>
            <div><b>Made for daily use</b><small>Balanced proportions</small></div>
          </div>
          <div className="value-item">
            <span className="value-mark"><MessageCircle size={16} strokeWidth={1.5} /></span>
            <div><b>Direct studio support</b><small>Talk with our team</small></div>
          </div>
        </div>
      </section>

      <section className="home-featured container-wide">
        <div className="section-heading-row">
          <div>
            <p className="section-kicker">Selected pieces</p>
            <h2 className="section-heading">Good things,<br /><em>in good company</em></h2>
          </div>
          <Link to="/shop" className="text-link">
            View the collection <ArrowUpRight size={15} strokeWidth={1.5} />
          </Link>
        </div>
        {storeLoading ? (
          <div className="product-grid">
            {[1, 2, 3].map(item => <SkeletonCard key={item} />)}
          </div>
        ) : (
          <div className="product-grid">
            {featured.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                favourite={favourites.includes(product.id)}
                onFavourite={onFavourite}
              />
            ))}
          </div>
        )}
      </section>

      <section className="home-story-band">
        <div className="container-wide home-story-inner">
          <div>
            <p className="section-kicker">Our point of view</p>
            <h2>{(settings.storyTitle || 'Good things take a little time').replace(/\.$/, '')}</h2>
            <p>
              {settings.storyText ||
                'We believe the objects we reach for every day deserve thought. Our studio brings together honest materials, quiet forms and a love for the rituals that make a place feel like home.'}
            </p>
            <Link to="/our-story" className="story-link">
              Read our story <ArrowUpRight size={15} strokeWidth={1.5} />
            </Link>
          </div>
          <div className="studio-editorial-card">
            <blockquote>
              Objects shaped for <em>slow mornings</em> and tables that stay warm
            </blockquote>
            <div className="studio-editorial-meta">
              <div>
                <span>Material</span>
                <strong>Glazed stoneware</strong>
              </div>
              <div>
                <span>Approach</span>
                <strong>Small-batch firing</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="visit-band">
        <div className="container-wide visit-band-inner">
          <div>
            <p className="section-kicker section-kicker-light">Studio visits</p>
            <h2>Good things are<br /><em>better in person</em></h2>
            <p>See the pieces up close. Schedule a studio visit or product conversation.</p>
          </div>
          <Link to="/book-meeting" className="visit-button">
            Schedule a meeting <ArrowUpRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </section>

      <section className="process-section">
        <div className="container-wide">
          <p className="section-kicker">The craft</p>
          <h2>From raw clay to <em>golden</em> glaze</h2>
          <div className="process-grid">
            {[['01','Clay','Local clay is wedged and prepared by hand.'],['02','Shape','Each piece is thrown and refined on the wheel.'],['03','Fire','Slow kiln firing makes it strong and lasting.'],['04','Glaze','Hand-finished glazes give every piece its glow.']].map(([n,t,d]) => (
              <article key={n} className="process-step"><span>{n}</span><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="visit-section">
        <div className="container-wide visit-inner">
          <div>
            <p className="section-kicker">Visit the workshop</p>
            <h2>Mahmood Ceramics, <em>Gujrat</em></h2>
            <p>GT Road, near Gujrat Floor Mill, Khatala, Gujrat 50700</p>
          </div>
          <a className="hero-button" href="https://maps.app.goo.gl/ADZCoReXC7sMDPwKA" target="_blank" rel="noopener noreferrer">
            Get directions <ArrowUpRight size={16} strokeWidth={1.5} />
          </a>
        </div>
      </section>
    </>
  );
}
