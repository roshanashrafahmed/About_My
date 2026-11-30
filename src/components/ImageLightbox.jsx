import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Full-screen image viewer: arrows / swipe / thumbnails to move, Esc or backdrop to close.
 * images: [{ src, caption }]
 */
export default function ImageLightbox({ images, title, note, onClose }) {
  const [index, setIndex] = useState(0);
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const count = images.length;
  const go = (step) => setIndex((i) => (i + step + count) % count);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // preload neighbours so arrowing feels instant
  useEffect(() => {
    [1, -1].forEach((s) => { const img = new Image(); img.src = images[(index + s + count) % count].src; });
  }, [index, images, count]);

  const current = images[index];

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="lightbox-top">
        <div className="lightbox-title">
          <strong>{title}</strong>
          {note && <span className="lightbox-note">{note}</span>}
        </div>
        <span className="lightbox-count">{index + 1} / {count}</span>
        <button ref={closeRef} type="button" className="lightbox-btn" aria-label="Close" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>

      <figure
        className="lightbox-stage"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <img key={current.src} src={current.src} alt={current.caption} className="lightbox-img" />
        <figcaption className="lightbox-caption">{current.caption}</figcaption>
      </figure>

      {count > 1 && (
        <>
          <button type="button" className="lightbox-btn lightbox-nav prev" aria-label="Previous image" onClick={() => go(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <button type="button" className="lightbox-btn lightbox-nav next" aria-label="Next image" onClick={() => go(1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
          <div className="lightbox-thumbs">
            {images.map((img, i) => (
              <button
                type="button"
                key={img.src}
                className={`lightbox-thumb${i === index ? ' active' : ''}`}
                aria-label={img.caption}
                aria-current={i === index}
                onClick={() => setIndex(i)}
              >
                <img src={img.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>,
    document.body,
  );
}
