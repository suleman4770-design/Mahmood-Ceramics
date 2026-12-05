import React, { useRef, useState } from 'react';
import { ImagePlus, Save, X } from 'lucide-react';

export default function CropUpload({ onCropped, currentImage }) {
  const fileRef = useRef(null);
  const imageRef = useRef(null);
  const [source, setSource] = useState('');
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [error, setError] = useState('');
  const ratio = 4 / 4.65;

  function chooseFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    if (file.size > 7 * 1024 * 1024) { setError('Image must be smaller than 7 MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => { setSource(String(reader.result)); setZoom(1); setX(50); setY(50); setError(''); };
    reader.onerror = () => setError('Could not read this image. Try another file.');
    reader.readAsDataURL(file);
  }

  function createCrop() {
    const image = imageRef.current;
    if (!image) return;
    const imageRatio = image.naturalWidth / image.naturalHeight;
    let cropW, cropH;
    if (imageRatio > ratio) { cropH = image.naturalHeight / zoom; cropW = cropH * ratio; }
    else { cropW = image.naturalWidth / zoom; cropH = cropW / ratio; }
    const sx = Math.max(0, Math.min(image.naturalWidth - cropW, (image.naturalWidth - cropW) * (x / 100)));
    const sy = Math.max(0, Math.min(image.naturalHeight - cropH, (image.naturalHeight - cropH) * (y / 100)));
    const canvas = document.createElement('canvas');
    canvas.width = 720; canvas.height = 837;
    const ctx = canvas.getContext('2d');
    if (!ctx) { setError('Your browser could not create the image crop.'); return; }
    ctx.drawImage(image, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
    const finishCrop = (blob, extension, mimeType) => {
      if (!blob) { setError('Could not crop this image.'); return; }
      onCropped(new File([blob], `product-${Date.now()}.${extension}`, { type: mimeType }), URL.createObjectURL(blob));
      setSource('');
    };
    canvas.toBlob(webpBlob => {
      if (webpBlob?.type === 'image/webp') finishCrop(webpBlob, 'webp', 'image/webp');
      else canvas.toBlob(jpegBlob => finishCrop(jpegBlob, 'jpg', 'image/jpeg'), 'image/jpeg', .82);
    }, 'image/webp', .82);
  }

  return <div className="crop-upload">
    <input ref={fileRef} className="hidden" type="file" accept="image/*" onChange={event => chooseFile(event.target.files?.[0])}/>
    <button type="button" className="btn-outline crop-select" onClick={() => fileRef.current?.click()}><ImagePlus size={15}/> Choose product image</button>
    {currentImage && !source && <img src={currentImage} alt="Current product" className="crop-current-image" loading="lazy" decoding="async"/>}
    {source && <div className="crop-workspace"><p className="eyebrow">Crop preview · 4:4.65 ratio</p><div className="crop-preview"><img ref={imageRef} src={source} alt="Crop preview" style={{ objectFit: 'cover', transform: `scale(${zoom})`, objectPosition: `${x}% ${y}%` }}/></div><label className="field-label">Zoom<input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={event => setZoom(Number(event.target.value))}/></label><label className="field-label">Horizontal position<input type="range" min="0" max="100" value={x} onChange={event => setX(Number(event.target.value))}/></label><label className="field-label">Vertical position<input type="range" min="0" max="100" value={y} onChange={event => setY(Number(event.target.value))}/></label><div className="crop-actions"><button type="button" onClick={createCrop} className="btn-primary"><Save size={14}/> Use this crop</button><button type="button" className="icon-btn" onClick={() => setSource('')} aria-label="Cancel crop"><X size={15}/></button></div></div>}
    {error && <p className="form-error">{error}</p>}
    <p className="field-hint">Images are cropped and compressed to 720 × 837 px for consistent catalogue loading.</p>
  </div>;
}
