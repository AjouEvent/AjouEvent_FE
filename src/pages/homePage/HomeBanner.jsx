import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LIMITS } from '../../constants/appConstants';

const AUTOPLAY_MS = 4000;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function HomeBanner({ images }) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef(null);
  const intervalRef = useRef(null);
  const count = Array.isArray(images) ? images.length : 0;

  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(count, 1)), [count]);
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + Math.max(count, 1)) % Math.max(count, 1)),
    [count],
  );

  const startAutoplay = useCallback(() => {
    clearInterval(intervalRef.current);
    if (count <= 1 || prefersReducedMotion()) return;
    intervalRef.current = setInterval(next, AUTOPLAY_MS);
  }, [count, next]);

  useEffect(() => {
    startAutoplay();
    return () => clearInterval(intervalRef.current);
  }, [startAutoplay]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > LIMITS.SWIPE_THRESHOLD) {
      delta > 0 ? next() : prev();
      startAutoplay();
    }
    touchStartX.current = null;
  };

  if (count === 0) {
    return (
      <div className="w-full px-5 pt-1 pb-1">
        <div className="w-full aspect-square max-h-[56dvh] lg:aspect-auto lg:h-[420px] lg:max-h-none bg-fill rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="w-full h-full px-5 pt-1 pb-1">
      <div
        role="region"
        aria-roledescription="캐러셀"
        aria-label="주요 행사 배너"
        className="relative h-full w-full aspect-square max-h-[56dvh] lg:aspect-auto lg:h-[420px] lg:max-h-none overflow-hidden rounded-2xl bg-fill"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((image, idx) => (
            <a
              key={idx}
              href={image.siteUrl}
              aria-label={`배너 ${idx + 1} / ${count} 자세히 보기`}
              aria-hidden={idx !== index}
              tabIndex={idx === index ? 0 : -1}
              className="group relative block min-w-full h-full flex-shrink-0 overflow-hidden"
            >
              {/* 넓은 화면에서는 포스터를 자르지 않고 가운데 두고, 같은 사진을 흐리게 깔아 빈 곳을 채운다 */}
              <img
                src={image.imgUrl}
                alt=""
                aria-hidden="true"
                className="hidden lg:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-70"
                loading="lazy"
              />
              <img
                src={image.imgUrl}
                alt=""
                className="relative w-full h-full object-cover lg:object-contain hover-zoom"
                fetchpriority={idx === 0 ? 'high' : 'low'}
                loading={idx === 0 ? 'eager' : 'lazy'}
              />
            </a>
          ))}
        </div>

        {count > 1 && (
          <div
            aria-hidden="true"
            className="absolute bottom-3 right-3 bg-black/45 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums pointer-events-none"
          >
            {index + 1} / {count}
          </div>
        )}
      </div>
    </div>
  );
}
