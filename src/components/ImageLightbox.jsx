import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Full-screen image viewer. Screenshots are stacked in a vertical track that
 * snaps to one image at a time, so the next one rises from below: scroll the
 * mouse wheel / trackpad, swipe up, use the arrows or keys, or pick a
 * thumbnail. Esc or the backdrop closes it.
 * images: [{ src, caption }]
 */
export default function ImageLightbox({ images, title, note, onClose }) {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const closeRef = useRef(null);
  const trackRef = useRef(null);
  const thumbsRef = useRef(null);
  const count = images.length;

  const scrollToSlide = (i) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = document.documentElement.hasAttribute('data-reduce-motion');
    track.scrollTo({ top: i * track.clientHeight, behavior: reduce ? 'auto' : 'smooth' });
  };
  const go = (step) => scrollToSlide((indexRef.current + step + count) % count);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track which slide is in view as the track scrolls.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const i = Math.round(track.scrollTop / track.clientHeight);
        if (i !== indexRef.current && i >= 0 && i < count) {
          indexRef.current = i;
          setIndex(i);
        }
      });
    };
    // Keep the current slide in place when the window is resized.
    const onResize = () => { track.scrollTop = indexRef.current * track.clientHeight; };
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [count]);

  // Keep the active thumbnail visible in the strip.
  useEffect(() => {
    const thumb = thumbsRef.current?.children[index];
    thumb?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  const closeOnBackdrop = (e) => { if (e.target === e.currentTarget) onClose(); };

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title} onClick={closeOnBackdrop}>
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

      <div className="lightbox-track" ref={trackRef}>
        {images.map((img, i) => (
          <figure className="lightbox-stage" key={img.src} onClick={closeOnBackdrop} aria-hidden={i !== index}>
            <img src={img.src} alt={img.caption} className="lightbox-img" loading={Math.abs(i - index) <= 1 ? 'eager' : 'lazy'} draggable="false" />
            <figcaption className="lightbox-caption">{img.caption}</figcaption>
          </figure>
        ))}
      </div>

      {count > 1 && (
        <>
          <button type="button" className="lightbox-btn lightbox-nav prev" aria-label="Previous image" onClick={() => go(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
          </button>
          <button type="button" className="lightbox-btn lightbox-nav next" aria-label="Next image" onClick={() => go(1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div className="lightbox-thumbs" ref={thumbsRef}>
            {images.map((img, i) => (
              <button
                type="button"
                key={img.src}
                className={`lightbox-thumb${i === index ? ' active' : ''}`}
                aria-label={img.caption}
                aria-current={i === index}
                onClick={() => scrollToSlide(i)}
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
