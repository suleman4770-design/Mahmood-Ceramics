import React, { useState } from 'react';
import { Box, Globe2, Plus, Save, Search, Tag, Trash2, Upload } from 'lucide-react';

const defaultHeroSlides = [
  {
    eyebrow: 'Crafted for everyday rituals',
    title: 'A little warmth, in every little thing',
    body: 'Thoughtful ceramic pieces with soft silhouettes, tactile finishes, and a place in the moments you return to.',
    cta: 'Explore the collection',
    note: 'Made to be held',
    model: '/models/cup.glb',
    image: '/images/cup.svg'
  },
  {
    eyebrow: 'Slow starts and long conversations',
    title: 'Make a moment of the ordinary',
    body: 'Sculptural cups and mugs, shaped to feel balanced in your hands and quiet on your table.',
    cta: 'Find your favourite',
    note: 'A softer morning',
    model: '/models/mug.glb',
    image: '/images/mug.svg'
  },
  {
    eyebrow: 'A table is better when shared',
    title: 'Gather around something lasting',
    body: 'Considered teaware for familiar faces, afternoon light, and conversations that take their time.',
    cta: 'Discover teaware',
    note: 'Pour another cup',
    model: '/models/teapot.glb',
    image: '/images/teapot.svg'
  }
];

const sampleModels = ['/models/cup.glb', '/models/mug.glb', '/models/teapot.glb'];

export default function AdminSettingsPage({
  settings, setSettings, busy, onSave, onUploadLogo, onUploadImage, onUploadModel, onNotify
}) {
  const [uploadingKey, setUploadingKey] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [activeTab, setActiveTab] = useState('all');

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'brand', label: 'Brand' },
    { id: 'hero', label: 'Hero & 3D' },
    { id: 'story', label: 'Our story' },
    { id: 'seo', label: 'SEO' }
  ];
  const showSection = id => activeTab === 'all' || activeTab === id;

  const update = (key, value) => {
    setSettings(current => ({ ...current, [key]: value }));
    if (fieldErrors[key]) setFieldErrors(current => ({ ...current, [key]: '' }));
  };

  const slides = Array.isArray(settings.heroSlides) && settings.heroSlides.length
    ? settings.heroSlides
    : defaultHeroSlides;

  function updateSlide(index, field, value) {
    setSettings(current => {
      const base = Array.isArray(current.heroSlides) && current.heroSlides.length
        ? current.heroSlides
        : defaultHeroSlides;
      const next = base.map((item, i) => (i === index ? { ...item, [field]: value } : item));
      return {
        ...current,
        heroSlides: next,
        ...(index === 0 && field === 'title' ? { heroTitle: value } : {}),
        ...(index === 0 && field === 'body' ? { heroDescription: value } : {})
      };
    });
    if (index === 0 && field === 'title' && fieldErrors.slide0Title) {
      setFieldErrors(current => ({ ...current, slide0Title: '' }));
    }
    if (index === 0 && field === 'body' && fieldErrors.slide0Body) {
      setFieldErrors(current => ({ ...current, slide0Body: '' }));
    }
  }

  function addSlide() {
    setSettings(current => {
      const base = Array.isArray(current.heroSlides) && current.heroSlides.length
        ? current.heroSlides
        : defaultHeroSlides;
      if (base.length >= 5) return current;
      return {
        ...current,
        heroSlides: [
          ...base,
          {
            eyebrow: 'Small-batch ceramics',
            title: 'Shaped for the everyday',
            body: 'Considered forms made for daily rituals.',
            cta: 'Explore the collection',
            note: 'Hand-finished stoneware',
            model: '/models/cup.glb',
            image: '/images/cup.svg'
          }
        ]
      };
    });
  }

  function removeSlide(index) {
    setSettings(current => {
      const base = Array.isArray(current.heroSlides) && current.heroSlides.length
        ? current.heroSlides
        : defaultHeroSlides;
      if (base.length <= 1) return current;
      return { ...current, heroSlides: base.filter((_, i) => i !== index) };
    });
  }

  async function handleSlideFile(index, type, file) {
    if (!file) return;
    const key = `${index}-${type}`;
    setUploadingKey(key);
    try {
      const url = type === 'model' ? await onUploadModel(file) : await onUploadImage(file);
      updateSlide(index, type, url);
      onNotify?.('success', `${type === 'model' ? '3D model' : 'Poster image'} uploaded`, 'Click Save & publish changes to update the live site.');
    } catch (error) {
      onNotify?.('error', 'Upload failed', error.message || 'Could not upload file.');
    } finally {
      setUploadingKey('');
    }
  }

  function handleSaveSubmit(event) {
    const required = [
      ['brandName', 'Brand name is required.'],
      ['announcementText', 'Announcement strip text is required.'],
      ['contactEmail', 'Contact email is required.'],
      ['storyTitle', 'Our story heading is required.'],
      ['storyText', 'Our story text is required.'],
      ['seoTitle', 'SEO page title is required.'],
      ['seoDescription', 'SEO meta description is required.']
    ];
    const errors = {};
    for (const [key, msg] of required) {
      if (!String(settings[key] || '').trim()) errors[key] = msg;
    }
    if (!String(slides[0]?.title || settings.heroTitle || '').trim()) {
      errors.slide0Title = 'Hero heading is required.';
    }
    if (!String(slides[0]?.body || settings.heroDescription || '').trim()) {
      errors.slide0Body = 'Hero description is required.';
    }
    if (slides.some(item => !String(item?.model || '').trim())) {
      errors.heroModel = 'Every hero slide must use a 3D model (.glb / .gltf).';
    }

    if (Object.keys(errors).length > 0) {
      event.preventDefault();
      setFieldErrors(errors);
      setActiveTab('all');
      onNotify?.('error', 'Missing required fields', 'Please fill in the highlighted settings before publishing.');
      const firstKey = Object.keys(errors)[0];
      window.setTimeout(() => {
        event.currentTarget?.querySelector(`[name="${firstKey}"]`)?.focus();
      }, 20);
      return;
    }

    setFieldErrors({});
    onSave(event);
  }

  return (
    <section className="admin-page-content">
      <div className="admin-page-heading">
        <div>
          <p className="section-kicker">The storefront</p>
          <h1>Website settings</h1>
          <p>Update the public details, brand logo, hero 3D slides, story copy, and search metadata.</p>
        </div>
        <span className="admin-page-heading-seal"><Globe2 size={20} strokeWidth={1.5} /></span>
      </div>

      <form onSubmit={handleSaveSubmit} className="admin-settings-form" noValidate>
        <div className="admin-settings-filterbar">
          <div className="admin-settings-tabs" role="tablist" aria-label="Filter settings sections">
            {tabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`admin-settings-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button type="submit" className="btn-primary !min-h-[36px] !px-4 !text-[13px]" disabled={busy || Boolean(uploadingKey)}>
            <Save size={14} strokeWidth={1.5} /> {busy ? 'Publishing…' : 'Save & publish'}
          </button>
        </div>

        <div className={`admin-settings-section ${showSection('brand') ? '' : 'hidden'}`}>
          <div className="admin-settings-title">
            <span><Tag size={16} strokeWidth={1.5} /></span>
            <div>
              <h2>Brand essentials</h2>
              <p>The logo and details customers see first.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="field-label">
              Brand name *
              <input
                name="brandName"
                className={`field ${fieldErrors.brandName ? 'field-invalid' : ''}`}
                maxLength={40}
                value={settings.brandName}
                onChange={event => update('brandName', event.target.value)}
                aria-invalid={Boolean(fieldErrors.brandName)}
              />
              {fieldErrors.brandName && <span className="field-error-text">{fieldErrors.brandName}</span>}
            </label>
            <label className="field-label">
              WhatsApp number
              <input
                name="whatsappNumber"
                className="field"
                maxLength={20}
                value={settings.whatsappNumber}
                onChange={event => update('whatsappNumber', event.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 92XXXXXXXXXX"
              />
              <span className="field-hint">Digits only, including country code.</span>
            </label>

            <div className="field-label full-field">
              <span>Brand logo</span>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="brand-symbol-preview">
                  {settings.logoUrl ? (
                    <img src={settings.logoUrl} alt="Brand logo preview" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <span>{(settings.brandName || 'M').trim().charAt(0).toUpperCase() || 'M'}</span>
                  )}
                </div>
                <label className="btn-outline cursor-pointer !min-h-[38px] !px-4 !text-[13px]">
                  <Upload size={15} strokeWidth={1.5} />
                  <span>{settings.logoUrl ? 'Replace logo' : 'Upload logo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={busy}
                    onChange={event => {
                      const file = event.target.files?.[0];
                      if (file && onUploadLogo) onUploadLogo(file);
                      event.target.value = '';
                    }}
                  />
                </label>
                {settings.logoUrl && (
                  <button
                    type="button"
                    className="btn-outline !min-h-[38px] !px-3 !text-[13px]"
                    disabled={busy}
                    onClick={() => update('logoUrl', '')}
                  >
                    <Trash2 size={14} strokeWidth={1.5} /> Remove logo
                  </button>
                )}
              </div>
              <span className="field-hint">Square PNG, JPG, or SVG recommended. If no image is uploaded, the brand initial is shown.</span>
            </div>

            <label className="field-label full-field">
              Announcement strip *
              <input
                name="announcementText"
                className={`field ${fieldErrors.announcementText ? 'field-invalid' : ''}`}
                maxLength={140}
                value={settings.announcementText}
                onChange={event => update('announcementText', event.target.value)}
                aria-invalid={Boolean(fieldErrors.announcementText)}
              />
              {fieldErrors.announcementText && <span className="field-error-text">{fieldErrors.announcementText}</span>}
            </label>
            <label className="field-label">
              Contact email *
              <input
                name="contactEmail"
                className={`field ${fieldErrors.contactEmail ? 'field-invalid' : ''}`}
                type="email"
                maxLength={160}
                value={settings.contactEmail}
                onChange={event => update('contactEmail', event.target.value)}
                aria-invalid={Boolean(fieldErrors.contactEmail)}
              />
              {fieldErrors.contactEmail && <span className="field-error-text">{fieldErrors.contactEmail}</span>}
            </label>
          </div>
        </div>

        <div className={`admin-settings-section ${showSection('hero') ? '' : 'hidden'}`}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="admin-settings-title !mb-0">
              <span><Box size={16} strokeWidth={1.5} /></span>
              <div>
                <h2>Hero section & 3D showcase</h2>
                <p>Slide 1 sets the main hero text (kept consistent across all slides). Upload a 3D (.glb / .gltf) model or poster for each slide.</p>
              </div>
            </div>
            {slides.length < 5 && (
              <button type="button" className="btn-outline !min-h-[36px] !px-3 !text-[13px]" onClick={addSlide}>
                <Plus size={14} strokeWidth={1.5} /> Add slide
              </button>
            )}
          </div>

          <div className="grid gap-5">
            {slides.map((slide, index) => (
              <div key={index} className="p-4 rounded-[var(--r-lg)] border border-[var(--line)] bg-[var(--bg)] grid gap-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
                  <strong className="text-sm font-medium text-[var(--ink)]">
                    Hero slide {index + 1} {index === 0 ? '(Main hero copy)' : '(Visual & plinth caption)'}
                  </strong>
                  {slides.length > 1 && (
                    <button
                      type="button"
                      className="icon-btn danger !w-8 !h-8"
                      onClick={() => removeSlide(index)}
                      aria-label={`Remove slide ${index + 1}`}
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  )}
                </div>

                <div className="admin-form-grid">
                  {index === 0 && (
                    <>
                      <label className="field-label">
                        Eyebrow text
                        <input
                          className="field !bg-[var(--surface)]"
                          maxLength={80}
                          value={slide.eyebrow || ''}
                          onChange={event => updateSlide(index, 'eyebrow', event.target.value)}
                        />
                      </label>
                      <label className="field-label">
                        Button label
                        <input
                          className="field !bg-[var(--surface)]"
                          maxLength={48}
                          value={slide.cta || ''}
                          onChange={event => updateSlide(index, 'cta', event.target.value)}
                        />
                      </label>
                      <label className="field-label full-field">
                        Hero heading *
                        <input
                          name="slide0Title"
                          className={`field !bg-[var(--surface)] ${fieldErrors.slide0Title ? 'field-invalid' : ''}`}
                          maxLength={120}
                          value={slide.title || ''}
                          onChange={event => updateSlide(index, 'title', event.target.value)}
                          aria-invalid={Boolean(fieldErrors.slide0Title)}
                        />
                        {fieldErrors.slide0Title && <span className="field-error-text">{fieldErrors.slide0Title}</span>}
                      </label>
                      <label className="field-label full-field">
                        Hero description *
                        <textarea
                          name="slide0Body"
                          className={`field field-textarea !bg-[var(--surface)] ${fieldErrors.slide0Body ? 'field-invalid' : ''}`}
                          maxLength={320}
                          value={slide.body || ''}
                          onChange={event => updateSlide(index, 'body', event.target.value)}
                          aria-invalid={Boolean(fieldErrors.slide0Body)}
                        />
                        {fieldErrors.slide0Body && <span className="field-error-text">{fieldErrors.slide0Body}</span>}
                      </label>
                    </>
                  )}

                  <label className="field-label">
                    Plinth caption
                    <input
                      className="field !bg-[var(--surface)]"
                      maxLength={48}
                      value={slide.note || ''}
                      onChange={event => updateSlide(index, 'note', event.target.value)}
                    />
                  </label>

                  <div className="field-label">
                    <span>Poster image (shown while 3D loads)</span>
                    <div className="flex items-center gap-2">
                      <input
                        className="field !bg-[var(--surface)] flex-1 min-w-0"
                        maxLength={300}
                        value={slide.image || ''}
                        onChange={event => updateSlide(index, 'image', event.target.value)}
                        placeholder="/images/cup.svg"
                      />
                      <label className="btn-outline cursor-pointer !min-h-[44px] !px-3 !text-[13px] shrink-0">
                        <Upload size={14} strokeWidth={1.5} />
                        <span>{uploadingKey === `${index}-image` ? '…' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={busy || Boolean(uploadingKey)}
                          onChange={event => {
                            const file = event.target.files?.[0];
                            event.target.value = '';
                            handleSlideFile(index, 'image', file);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="field-label full-field">
                    <span>3D object (.glb / .gltf)</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        className="field !bg-[var(--surface)] flex-1 min-w-[200px]"
                        value={sampleModels.includes(slide.model) ? slide.model : (slide.model ? '__custom__' : '/models/cup.glb')}
                        onChange={event => {
                          if (event.target.value !== '__custom__') updateSlide(index, 'model', event.target.value);
                        }}
                      >
                        <option value="/models/cup.glb">Sample · Cup</option>
                        <option value="/models/mug.glb">Sample · Mug</option>
                        <option value="/models/teapot.glb">Sample · Teapot</option>
                        {slide.model && !sampleModels.includes(slide.model) && (
                          <option value="__custom__">Uploaded · {slide.model.split('/').pop()}</option>
                        )}
                      </select>
                      <label className="btn-outline cursor-pointer !min-h-[44px] !px-4 !text-[13px]">
                        <Upload size={14} strokeWidth={1.5} />
                        <span>{uploadingKey === `${index}-model` ? 'Uploading…' : 'Upload 3D (.glb / .gltf)'}</span>
                        <input
                          type="file"
                          accept=".glb,.gltf"
                          className="hidden"
                          disabled={busy || Boolean(uploadingKey)}
                          onChange={event => {
                            const file = event.target.files?.[0];
                            event.target.value = '';
                            handleSlideFile(index, 'model', file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`admin-settings-section ${showSection('story') ? '' : 'hidden'}`}>
          <div className="admin-settings-title">
            <span><Globe2 size={16} strokeWidth={1.5} /></span>
            <div>
              <h2>Our story section</h2>
              <p>The words that introduce your studio on the homepage and story page.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="field-label full-field">
              Our story heading *
              <input
                name="storyTitle"
                className={`field ${fieldErrors.storyTitle ? 'field-invalid' : ''}`}
                maxLength={120}
                value={settings.storyTitle}
                onChange={event => update('storyTitle', event.target.value)}
                aria-invalid={Boolean(fieldErrors.storyTitle)}
              />
              {fieldErrors.storyTitle && <span className="field-error-text">{fieldErrors.storyTitle}</span>}
            </label>
            <label className="field-label full-field">
              Our story text *
              <textarea
                name="storyText"
                className={`field field-textarea field-textarea-large ${fieldErrors.storyText ? 'field-invalid' : ''}`}
                maxLength={1000}
                value={settings.storyText}
                onChange={event => update('storyText', event.target.value)}
                aria-invalid={Boolean(fieldErrors.storyText)}
              />
              {fieldErrors.storyText && <span className="field-error-text">{fieldErrors.storyText}</span>}
              <span className="field-hint">{settings.storyText.length}/1000 characters</span>
            </label>
          </div>
        </div>

        <div className={`admin-settings-section ${showSection('seo') ? '' : 'hidden'}`}>
          <div className="admin-settings-title">
            <span><Search size={16} strokeWidth={1.5} /></span>
            <div>
              <h2>Search engine details</h2>
              <p>These fields are hidden from the page body and update the HTML metadata.</p>
            </div>
          </div>
          <div className="admin-form-grid">
            <label className="field-label full-field">
              SEO page title *
              <input
                name="seoTitle"
                className={`field ${fieldErrors.seoTitle ? 'field-invalid' : ''}`}
                maxLength={90}
                value={settings.seoTitle}
                onChange={event => update('seoTitle', event.target.value)}
                aria-invalid={Boolean(fieldErrors.seoTitle)}
              />
              {fieldErrors.seoTitle && <span className="field-error-text">{fieldErrors.seoTitle}</span>}
              <span className="field-hint">{settings.seoTitle.length}/90 characters</span>
            </label>
            <label className="field-label full-field">
              SEO meta description *
              <textarea
                name="seoDescription"
                className={`field field-textarea ${fieldErrors.seoDescription ? 'field-invalid' : ''}`}
                maxLength={320}
                value={settings.seoDescription}
                onChange={event => update('seoDescription', event.target.value)}
                aria-invalid={Boolean(fieldErrors.seoDescription)}
              />
              {fieldErrors.seoDescription && <span className="field-error-text">{fieldErrors.seoDescription}</span>}
              <span className="field-hint">{settings.seoDescription.length}/320 characters</span>
            </label>
          </div>
        </div>

        <div className="admin-settings-save">
          <p>Changes are not public until you save.</p>
          <button className="btn-primary" disabled={busy || Boolean(uploadingKey)}>
            <Save size={15} strokeWidth={1.5} /> {busy ? 'Publishing…' : 'Save & publish changes'}
          </button>
        </div>
      </form>
    </section>
  );
}
