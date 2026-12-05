import React, { useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';

// The 3D library (three.js + model-viewer, ~1 MB) is only downloaded when a 3D view is actually shown.
let viewerPromise;
export function loadModelViewer() {
  if (!viewerPromise) viewerPromise = import('@google/model-viewer').catch(error => { viewerPromise = undefined; throw error; });
  return viewerPromise;
}

// Large screens with a mouse (and the hero showcase) load 3D automatically; detail views on phones tap to load it.
function canAutoLoad(variant) {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (navigator.connection?.saveData) return false;
  if (variant === 'hero') return true;
  return window.matchMedia('(min-width: 981px) and (hover: hover)').matches;
}

export default function ModelStage({ src, poster, alt, className = '', variant = 'detail', auto = true, children }) {
  const hostRef = useRef(null);
  const autoLoad = auto && canAutoLoad(variant);
  const [wanted, setWanted] = useState(autoLoad);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Auto-load once the stage is visible, never before first paint.
  useEffect(() => {
    if (!autoLoad || wanted) return undefined;
    const node = hostRef.current;
    if (!node || !('IntersectionObserver' in window)) return undefined;
    let timer = 0;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        timer = window.setTimeout(() => setWanted(true), 250);
      }
    }, { rootMargin: '100px' });
    observer.observe(node);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [autoLoad, wanted, src]);

  useEffect(() => {
    setWanted(autoLoad); setReady(false); setFailed(false);
  }, [src, autoLoad]);

  useEffect(() => {
    if (!wanted) return undefined;
    let cancelled = false;
    loadModelViewer().then(() => { if (!cancelled) setReady(true); }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [wanted]);

  const showViewer = wanted && ready && !failed;

  return (
    <div ref={hostRef} className={`model-stage model-stage-${variant} ${className}`}>
      {showViewer ? (
        <model-viewer
          src={src}
          {...(poster && variant !== 'hero' ? { poster } : {})}
          alt={alt}
          camera-controls
          auto-rotate
          rotation-per-second="12deg"
          touch-action="pan-y"
          interaction-prompt="none"
          shadow-intensity="0.55"
          exposure="1.05"
          loading="eager"
          reveal="auto"
          className="model-viewer-el"
        />
      ) : (
        <>
          {poster && variant !== 'hero' && <img src={poster} alt={alt} className="model-poster" decoding="async" />}
          {!failed && (
            <button type="button" className="model-load" onClick={() => setWanted(true)} disabled={wanted} aria-label="Load interactive 3D view">
              <Box size={15} strokeWidth={1.5} />
              <span>{wanted ? 'Loading 3D…' : 'View in 3D'}</span>
            </button>
          )}
        </>
      )}
      {children}
    </div>
  );
}
