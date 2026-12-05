import React, { useState } from 'react';
import { ImagePlus, Package, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import CropUpload from '../../components/admin/CropUpload.jsx';

const sampleModels = ['/models/cup.glb', '/models/mug.glb', '/models/teapot.glb'];

export default function AdminProductsPage({
  products, editing, form, setForm, cropPreview, setCropFile, setCropPreview,
  busy, onStartNew, onStartEdit, onCancel, onSave, onDelete, onUploadModel, onUploadImage, onNotify
}) {
  const [uploadingModel, setUploadingModel] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const extraImages = Array.isArray(form.images) ? form.images : [];
  const MAX_EXTRA = 8;
  const [fieldErrors, setFieldErrors] = useState({});

  function updateField(key, value) {
    setForm(current => ({ ...current, [key]: value }));
    if (fieldErrors[key]) setFieldErrors(current => ({ ...current, [key]: '' }));
  }

  async function handleModelUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onUploadModel) return;
    setUploadingModel(true);
    try {
      const url = await onUploadModel(file);
      updateField('model', url);
      onNotify?.('success', '3D model uploaded', 'Click Save product to publish it.');
    } catch (error) {
      onNotify?.('error', '3D model upload failed', error.message || 'Could not upload 3D model.');
    } finally {
      setUploadingModel(false);
    }
  }

  // Shrinks a photo to max 1200px (WebP/JPEG) in the browser before uploading, so galleries stay fast.
  function shrinkPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(webp => {
          if (webp?.type === 'image/webp') return resolve(new File([webp], `photo-${Date.now()}.webp`, { type: 'image/webp' }));
          canvas.toBlob(jpg => jpg ? resolve(new File([jpg], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' })) : reject(new Error('Could not process this photo.')), 'image/jpeg', 0.82);
        }, 'image/webp', 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read this photo.')); };
      img.src = url;
    });
  }

  async function handlePhotosUpload(event) {
    const files = Array.from(event.target.files || []).filter(file => file.type.startsWith('image/'));
    event.target.value = '';
    if (!files.length || !onUploadImage) return;
    const room = MAX_EXTRA - extraImages.length;
    if (room <= 0) { onNotify?.('error', 'Photo limit reached', `You can add up to ${MAX_EXTRA} extra photos.`); return; }
    setUploadingPhotos(true);
    try {
      const urls = [];
      for (const file of files.slice(0, room)) urls.push(await onUploadImage(await shrinkPhoto(file)));
      setForm(current => ({ ...current, images: [...(Array.isArray(current.images) ? current.images : []), ...urls] }));
      onNotify?.('success', `${urls.length} photo${urls.length === 1 ? '' : 's'} added`, 'Click Save product to publish them.');
    } catch (error) {
      onNotify?.('error', 'Photo upload failed', error.message || 'Could not upload photos.');
    } finally {
      setUploadingPhotos(false);
    }
  }

  function removePhoto(url) {
    setForm(current => ({ ...current, images: (current.images || []).filter(item => item !== url) }));
  }

  function handleSaveSubmit(event) {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Please enter a product name.';
    if (!form.dimensions.trim()) errors.dimensions = 'Please enter product dimensions.';
    if (!cropPreview && !form.image) errors.image = 'Please upload a product image.';

    if (Object.keys(errors).length > 0) {
      event.preventDefault();
      setFieldErrors(errors);
      onNotify?.('error', 'Missing required fields', 'Please complete the highlighted product fields.');
      const firstKey = Object.keys(errors)[0];
      event.currentTarget.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }
    setFieldErrors({});
    onSave(event);
  }

  return (
    <section className="admin-page-content">
      <div className="admin-page-heading">
        <div>
          <p className="section-kicker">The catalogue</p>
          <h1>Products</h1>
          <p>Keep your pieces looking their best. Changes are reflected on the storefront after saving.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => { setFieldErrors({}); onStartNew(); }}>
          <Plus size={16} strokeWidth={1.5} /> Create new product
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={handleSaveSubmit} className="admin-editor-card" noValidate>
          <div className="admin-editor-heading">
            <div>
              <p className="section-kicker">{editing === 'new' ? 'New listing' : 'Edit listing'}</p>
              <h2>{editing === 'new' ? 'Add a new piece' : 'Refine this piece'}</h2>
            </div>
            <button type="button" className="icon-btn" onClick={() => { setFieldErrors({}); onCancel(); }} aria-label="Close editor">
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>
          <div className="admin-editor-grid">
            <div className="admin-form-grid">
              <label className="field-label full-field">
                Product name *
                <input
                  name="name"
                  className={`field ${fieldErrors.name ? 'field-invalid' : ''}`}
                  value={form.name}
                  onChange={event => updateField('name', event.target.value)}
                  required
                  placeholder="e.g. Dune breakfast cup"
                  aria-invalid={Boolean(fieldErrors.name)}
                />
                {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
              </label>
              <label className="field-label">
                Category
                <select className="field" value={form.category} onChange={event => updateField('category', event.target.value)}>
                  <option>Cups</option>
                  <option>Mugs</option>
                  <option>Teaware</option>
                </select>
              </label>
              <label className="field-label">
                Dimensions *
                <input
                  name="dimensions"
                  className={`field ${fieldErrors.dimensions ? 'field-invalid' : ''}`}
                  value={form.dimensions}
                  onChange={event => updateField('dimensions', event.target.value)}
                  placeholder="e.g. 8 × 8 × 7 cm"
                  required
                  aria-invalid={Boolean(fieldErrors.dimensions)}
                />
                <span className="field-hint">Current catalogue values are sample estimates (H × body diameter × overall width including handle). Measure each physical piece before publishing.</span>
                {fieldErrors.dimensions && <span className="field-error-text">{fieldErrors.dimensions}</span>}
              </label>
              <label className="field-label">
                Material
                <input className="field" value={form.material} onChange={event => updateField('material', event.target.value)} placeholder="e.g. Stoneware" />
              </label>
              <label className="field-label">
                Small tag
                <input className="field" value={form.tag || ''} onChange={event => updateField('tag', event.target.value)} placeholder="New / Small batch" />
              </label>

              <div className="field-label full-field">
                <span>3D model (optional)</span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="field flex-1 min-w-[200px]"
                    value={sampleModels.includes(form.model) || !form.model ? (form.model || '') : '__custom__'}
                    onChange={event => {
                      if (event.target.value !== '__custom__') updateField('model', event.target.value);
                    }}
                  >
                    <option value="">No 3D model</option>
                    <option value="/models/cup.glb">Sample · Cup</option>
                    <option value="/models/mug.glb">Sample · Mug</option>
                    <option value="/models/teapot.glb">Sample · Teapot</option>
                    {form.model && !sampleModels.includes(form.model) && (
                      <option value="__custom__">Uploaded · {form.model.split('/').pop()}</option>
                    )}
                  </select>
                  <label className="btn-outline cursor-pointer !min-h-[44px] !px-4 !text-[13px]">
                    <Upload size={15} strokeWidth={1.5} />
                    <span>{uploadingModel ? 'Uploading…' : 'Upload .glb / .gltf'}</span>
                    <input type="file" accept=".glb,.gltf" className="hidden" disabled={busy || uploadingModel} onChange={handleModelUpload} />
                  </label>
                </div>
                <span className="field-hint">Choose a sample model or upload your own .glb / .gltf file (up to 25 MB).</span>
              </div>

              <label className="field-label full-field">
                Description
                <textarea className="field field-textarea" value={form.description} onChange={event => updateField('description', event.target.value)} placeholder="Describe the shape, finish and character…" />
              </label>
            </div>
            <div className={`admin-image-column ${fieldErrors.image ? 'upload-invalid' : ''}`}>
              <p className="field-label">Product photography *</p>
              <CropUpload
                currentImage={cropPreview || form.image}
                onCropped={(file, preview) => {
                  setCropFile(file);
                  setCropPreview(preview);
                  if (fieldErrors.image) setFieldErrors(current => ({ ...current, image: '' }));
                }}
              />
              {fieldErrors.image && <span className="field-error-text block mt-2">{fieldErrors.image}</span>}
              <div className="extra-photos">
                <p className="field-label">More photos (optional)</p>
                {extraImages.length > 0 && (
                  <ul className="extra-photos-list">
                    {extraImages.map(url => (
                      <li key={url}>
                        <img src={url} alt="" width="64" height="74" loading="lazy" decoding="async" />
                        <button type="button" onClick={() => removePhoto(url)} aria-label="Remove photo"><X size={12} strokeWidth={2} /></button>
                      </li>
                    ))}
                  </ul>
                )}
                <label className="btn-outline extra-photos-add">
                  <ImagePlus size={15} strokeWidth={1.5} />
                  <span>{uploadingPhotos ? 'Uploading…' : 'Add photos'}</span>
                  <input type="file" accept="image/*" multiple className="hidden" disabled={busy || uploadingPhotos || extraImages.length >= MAX_EXTRA} onChange={handlePhotosUpload} />
                </label>
                <span className="field-hint">Up to {MAX_EXTRA}. Shoppers swipe or use the arrows to see them.</span>
              </div>
            </div>
          </div>
          <div className="admin-editor-actions">
            <button type="button" className="btn-outline" onClick={() => { setFieldErrors({}); onCancel(); }}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={busy || uploadingModel || uploadingPhotos}>
              <Save size={15} strokeWidth={1.5} /> {busy ? 'Saving…' : 'Save product'}
            </button>
          </div>
        </form>
      )}

      <div className="admin-catalogue-header">
        <div>
          <p className="section-kicker">Your pieces</p>
          <h2>Current catalogue</h2>
        </div>
        <span>{products.length} {products.length === 1 ? 'piece' : 'pieces'}</span>
      </div>

      <div className="admin-product-list">
        {products.map(product => (
          <article key={product.id} className="admin-product-row">
            <img src={product.image} alt={product.name} width="86" height="100" loading="lazy" decoding="async" />
            <div className="admin-product-info">
              <strong>{product.name}</strong>
              <span>{product.category} <i>·</i> {product.dimensions}</span>
              {(product.model || product.image || product.images?.length > 0) && <small>{[product.model && '3D model', product.image && `${(product.images?.length || 0) + 1} photos`].filter(Boolean).join(' · ')}</small>}
            </div>
            <div className="admin-product-actions">
              <button type="button" className="icon-btn" onClick={() => { setFieldErrors({}); onStartEdit(product); }} aria-label={`Edit ${product.name}`}>
                <Pencil size={16} strokeWidth={1.5} />
              </button>
              <button type="button" className="icon-btn danger" onClick={() => onDelete(product.id)} disabled={busy} aria-label={`Delete ${product.name}`}>
                <Trash2 size={16} strokeWidth={1.5} />
              </button>
            </div>
          </article>
        ))}
        {products.length === 0 && (
          <div className="admin-empty-products">
            <Package size={26} strokeWidth={1.5} />
            <h3>The shelf is waiting.</h3>
            <p>Add your first product to start building the collection.</p>
            <button className="btn-primary" type="button" onClick={onStartNew}>
              <Plus size={15} strokeWidth={1.5} /> Add a piece
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
