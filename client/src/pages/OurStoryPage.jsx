import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const values = [
  ['Thoughtful forms', 'Quiet silhouettes, considered proportions, and details that feel balanced in your hands.'],
  ['Honest materials', 'We celebrate the texture, weight, and natural variation that make stoneware feel personal.'],
  ['Everyday rituals', 'Pieces made to be used, shared, washed, and reached for again tomorrow.']
];

export default function OurStoryPage({ settings }) {
  return (
    <div className="page-shell story-page">
      <section className="story-page-hero container-wide">
        <div className="story-page-heading">
          <p className="section-kicker">About the studio</p>
          <h1 className="page-title">{(settings.storyTitle || 'Good things take a little time').replace(/\.$/, '')}</h1>
          <p>
            {settings.storyText ||
              'We believe the objects we reach for every day deserve thought. Our studio brings together honest materials, quiet forms and a love for the rituals that make a place feel like home.'}
          </p>
          <Link to="/book-meeting" className="hero-button">
            Plan a studio visit <ArrowUpRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
        <div className="story-page-art story-page-video-box">
          <video
            controls
            preload="metadata"
            playsInline
            aria-label="Studio film"
          >
            <source src="/videos/office-tour.mp4" type="video/mp4" />
            Your browser does not support video playback.
          </video>
        </div>
      </section>

      <section className="story-ceo-section">
        <div className="container-wide story-ceo-grid">
          <div className="story-ceo-media">
            <div className="story-ceo-frame">
              <img src="/images/ceo.jpg" alt="Chief Executive Officer of Mahmood Ceramics" />
            </div>
            <div className="story-ceo-caption">
              <span>Leadership</span>
              <span>Chief Executive Officer</span>
            </div>
          </div>
          <div className="story-ceo-copy">
            <p className="section-kicker">A word from our CEO</p>
            <h2 className="section-heading">Built on craft,<br /><em>guided by purpose</em></h2>
            <blockquote>
              “Every piece that leaves our kiln carries the patience of our artisans and our commitment to quality. We craft stoneware meant to be held, shared, and trusted every day.”
            </blockquote>
            <p className="story-ceo-role">
              Chief Executive Officer · {settings.brandName || 'Mahmood Ceramics'}
            </p>
          </div>
        </div>
      </section>

      <section className="story-values">
        <div className="container-wide">
          <div className="story-values-heading">
            <div>
              <p className="section-kicker">What matters to us</p>
              <h2 className="section-heading">A few things<br /><em>we believe in</em></h2>
            </div>
          </div>
          <div className="story-values-grid">
            {values.map(([title, body]) => (
              <article key={title} className="story-value-card">
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="story-bottom-cta">
        <div className="container-wide">
          <h2>Come see what<br /><em>we are making</em></h2>
          <Link to="/book-meeting" className="visit-button">
            Book a studio visit <ArrowUpRight size={16} strokeWidth={1.5} />
          </Link>
        </div>
      </section>
    </div>
  );
}
