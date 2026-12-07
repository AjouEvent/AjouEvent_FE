import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LIMITS } from '../../constants/appConstants';

const ARROW =
  'absolute top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm hover:bg-black/50 transition-colors';

export default function EventBanner({ images, onImageClick }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef(null);

  if (!images || images.length === 0) return null;

  const count = images.length;
  const next = () => setIndex((i) => (i + 1) % count);
  const prev = () => setIndex((i) => (i - 1 + count) % count);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > LIMITS.SWIPE_THRESHOLD) delta > 0 ? next() : prev();
    touchStartX.current = null;
  };

  return (
    <div
      role="region"
      aria-roledescription="캐러셀"
      aria-label="첨부 이미지"
      className="relative w-full h-full min-h-0 overflow-hidden bg-fill"
      style={{ WebkitTransform: 'translateZ(0)' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {images.map((src, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onImageClick(idx)}
          aria-label={`이미지 ${idx + 1} / ${count} 크게 보기`}
          aria-hidden={idx !== index}
          tabIndex={idx === index ? 0 : -1}
          className="absolute inset-0 p-0 border-none bg-transparent cursor-zoom-in transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${(idx - index) * 100}%)` }}
        >
          <img
            src={src}
            alt=""
            loading={idx === 0 ? 'eager' : 'lazy'}
            className="w-full h-full object-contain"
          />
        </button>
      ))}

      {count > 1 && (
        <>
          <button type="button" onClick={prev} aria-label="이전 이미지" className={`${ARROW} left-3`}>
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={next} aria-label="다음 이미지" className={`${ARROW} right-3`}>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
          <div
            aria-hidden="true"
            className="absolute bottom-3 right-3 bg-black/45 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums pointer-events-none"
          >
            {index + 1} / {count}
          </div>
        </>
      )}
    </div>
  );
}
