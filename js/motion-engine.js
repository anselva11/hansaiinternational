import { animate, inView, scroll, stagger } from './vendor/framer-motion.js';

const EASE_CORPORATE = [0.22, 1, 0.36, 1];

export function initMotion() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll('[data-motion]').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  // Subtle main content entrance for smooth page transitions
  const mainEl = document.querySelector('main');
  if (mainEl) {
    animate(
      mainEl,
      { opacity: [0.92, 1] },
      { duration: 0.45, easing: EASE_CORPORATE }
    );
  }

  // Hero entrance choreography
  const heroGroup = document.querySelector('[data-motion="hero"]');
  if (heroGroup) {
    const heroItems = heroGroup.querySelectorAll('[data-hero-item]');
    if (heroItems.length > 0) {
      animate(
        heroItems,
        { opacity: [0, 1], y: [22, 0] },
        {
          duration: 0.75,
          delay: stagger(0.1, { startDelay: 0.08 }),
          easing: EASE_CORPORATE
        }
      );
    }
  }

  // Hero background subtle scale settle
  const heroBg = document.querySelector('[data-motion="hero-bg"]');
  if (heroBg) {
    animate(
      heroBg,
      { opacity: [0.35, 1], scale: [1.06, 1.01] },
      { duration: 1.25, easing: EASE_CORPORATE }
    );
  }

  // Scroll indicator gentle float
  const scrollHint = document.querySelector('[data-motion="scroll-hint"]');
  if (scrollHint) {
    animate(
      scrollHint,
      { y: [0, 6, 0] },
      { duration: 2.4, repeat: Infinity, easing: 'ease-in-out' }
    );
  }

  // Scroll-triggered single element reveals
  document.querySelectorAll('[data-motion="reveal"]').forEach((el) => {
    el.style.opacity = '0';
    inView(
      el,
      () => {
        animate(
          el,
          { opacity: [0, 1], y: [20, 0] },
          { duration: 0.65, easing: EASE_CORPORATE }
        );
      },
      { amount: 0.14 }
    );
  });

  // Scroll-triggered staggered section children
  document.querySelectorAll('[data-motion="stagger"]').forEach((container) => {
    const items = container.querySelectorAll('[data-motion-item]');
    if (!items.length) return;
    items.forEach((item) => {
      item.style.opacity = '0';
    });
    inView(
      container,
      () => {
        animate(
          items,
          { opacity: [0, 1], y: [20, 0] },
          {
            duration: 0.6,
            delay: stagger(0.08),
            easing: EASE_CORPORATE
          }
        );
      },
      { amount: 0.1 }
    );
  });

  // Subtle image parallax on scroll
  document.querySelectorAll('[data-motion="parallax"]').forEach((target) => {
    const wrapper = target.closest('[data-parallax-wrapper]') || target.parentElement;
    if (!wrapper) return;
    scroll(
      animate(target, { y: [-18, 18] }),
      {
        target: wrapper,
        offset: ['start end', 'end start']
      }
    );
  });

  // Smooth page transition exit for internal navigation links
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      anchor.target === '_blank' ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    // Internal HTML navigation: subtle quick fade
    if (href.includes('.html') || href === '/' || href === './') {
      const targetUrl = new URL(anchor.href, window.location.href);
      if (targetUrl.origin === window.location.origin && targetUrl.pathname !== window.location.pathname) {
        e.preventDefault();
        if (mainEl) {
          animate(mainEl, { opacity: 0.35 }, { duration: 0.16, easing: 'ease-out' }).finished.then(() => {
            window.location.href = anchor.href;
          });
        } else {
          window.location.href = anchor.href;
        }
      }
    }
  });
}
