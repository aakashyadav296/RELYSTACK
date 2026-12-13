import { useEffect } from 'react';
import { AppPage } from '../types';

/**
 * Restores the live site's motion.js + art.js behavior inside the React SPA:
 * - Monotonic IntersectionObserver reveals (.reveal -> .in)
 * - Cubic ease-out count-up for [data-count] metrics
 * - Top 2px teal scroll progress bar (.wps-progress)
 * - Radial teal spotlight border (--mx / --my) on .tile cards
 * - 3D pointer tilt on .art-frame photography containers
 */
export function useMotionEnhancer(activePage: AppPage, subSlug?: string) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;

    // 1. Scroll progress bar
    const progressEl = document.querySelector('.wps-progress') as HTMLElement | null;
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      if (!progressEl || reduce) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressEl.style.width = `${pct.toFixed(2)}%`;
    };
    const onScroll = () => {
      if (ticking || reduce) return;
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });

    // 2. Monotonic scroll reveals (.reveal -> .in)
    const revealEls = Array.from(document.querySelectorAll('.reveal')) as HTMLElement[];
    let revealObserver: IntersectionObserver | null = null;
    if (!reduce && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
      );
      revealEls.forEach((el) => {
        el.classList.remove('in');
        revealObserver?.observe(el);
      });
    } else {
      revealEls.forEach((el) => el.classList.add('in'));
    }

    // 3. Tabular count-up once per visible metric ([data-count])
    const countEls = Array.from(document.querySelectorAll('[data-count]')) as HTMLElement[];
    let countObserver: IntersectionObserver | null = null;
    if (!reduce && 'IntersectionObserver' in window) {
      countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            const targetVal = parseFloat(el.dataset.count || '0');
            const prefix = el.dataset.countPrefix || '';
            const suffix = el.dataset.countSuffix || '';
            if (Number.isNaN(targetVal)) return;
            const t0 = performance.now();
            const dur = 1050;
            const step = (now: number) => {
              const p = Math.min(1, (now - t0) / dur);
              const eased = Math.round(targetVal * (1 - Math.pow(1 - p, 3)));
              el.textContent = `${prefix}${eased.toLocaleString()}${suffix}`;
              if (p < 1) window.requestAnimationFrame(step);
            };
            window.requestAnimationFrame(step);
            countObserver?.unobserve(el);
          });
        },
        { threshold: 0.35 },
      );
      countEls.forEach((el) => countObserver?.observe(el));
    }

    // 4. Delegated spotlight border tracking (.tile) & 3D perspective frame tilt (.art-frame)
    let activeFrame: HTMLElement | null = null;
    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const tile = target.closest?.('.tile') as HTMLElement | null;
      if (tile) {
        const r = tile.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          tile.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
          tile.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        }
      }

      if (!reduce && canHover) {
        const frame = target.closest?.('.art-frame') as HTMLElement | null;
        if (activeFrame && activeFrame !== frame) {
          activeFrame.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
          activeFrame.style.transform = '';
          activeFrame = null;
        }
        if (frame) {
          activeFrame = frame;
          const r = frame.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            frame.style.transition = 'transform 0.12s ease-out';
            frame.style.transform = `perspective(1100px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) translateY(-4px)`;
          }
        }
      }
    };

    const onPointerLeaveDoc = () => {
      if (activeFrame) {
        activeFrame.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
        activeFrame.style.transform = '';
        activeFrame = null;
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveDoc);

    return () => {
      window.removeEventListener('scroll', onScroll);
      revealObserver?.disconnect();
      countObserver?.disconnect();
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeaveDoc);
    };
  }, [activePage, subSlug]);
}
