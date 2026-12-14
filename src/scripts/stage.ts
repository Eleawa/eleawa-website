import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { TextPlugin } from 'gsap/TextPlugin';
import { SITE } from '../data/portfolio';

gsap.registerPlugin(DrawSVGPlugin, TextPlugin);
document.documentElement.classList.add('gsap-ready');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Keep footer copyright year current
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// ==========================================================================
// 1. Stage View Registry & Zero-Scroll GSAP Router
// ==========================================================================
const viewEls = Array.from(document.querySelectorAll<HTMLElement>('.view[data-view]'));
const viewIds = viewEls.map((v) => v.dataset.view ?? '');
const viewMap = new Map<string, HTMLElement>(viewEls.map((v) => [v.dataset.view ?? '', v]));

const navAnchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link[data-view-target]'));
const headerChapterIdx = document.getElementById('header-chapter-idx');
const headerChapterName = document.getElementById('header-chapter-name');
const headerChapterBtn = document.getElementById('header-chapter-btn');
const menuToggleBtn = document.getElementById('menu-toggle');
const menuTriggerLabel = document.getElementById('menu-trigger-label');
const navOverlay = document.getElementById('nav-overlay');
const ovPreviewChapter = document.getElementById('ov-preview-chapter');
const ovPreviewTagline = document.getElementById('ov-preview-tagline');
const ovPreviewFormula = document.getElementById('ov-preview-formula');

const dockDots = Array.from(document.querySelectorAll<HTMLButtonElement>('.dock-dot[data-view-target]'));
const dockPrevBtn = document.getElementById('dock-prev');
const dockNextBtn = document.getElementById('dock-next');
const dockPrevLabel = document.getElementById('dock-prev-label');
const dockNextLabel = document.getElementById('dock-next-label');
const dockCounter = document.getElementById('dock-counter');

let currentIndex = 0;
let activeTransition: gsap.core.Timeline | null = null;
let menuTimeline: gsap.core.Timeline | null = null;
let menuOpen = false;
let heroBooted = false;

function formatFormulaHtml(raw: string): string {
  return raw
    .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
    .replace(/_\{([^}]+)\}/g, '<sub>$1</sub>')
    .replace(/_([a-zA-Zθ]+)/g, '<sub>$1</sub>');
}

function setOverlayPreview(linkEl: HTMLAnchorElement | undefined) {
  if (!linkEl) return;
  const idx = linkEl.dataset.index ?? '';
  const title = linkEl.querySelector('.ov-title')?.textContent ?? '';
  const tagline = linkEl.dataset.tagline ?? '';
  const formula = linkEl.dataset.formula ?? '';
  if (ovPreviewChapter) ovPreviewChapter.textContent = `${idx} · ${title}`;
  if (ovPreviewTagline) ovPreviewTagline.textContent = tagline;
  if (ovPreviewFormula) ovPreviewFormula.innerHTML = formatFormulaHtml(formula);
}

function animateMenuIcon(open: boolean) {
  const topLine = menuToggleBtn?.querySelector('.menu-line-top');
  const botLine = menuToggleBtn?.querySelector('.menu-line-bot');
  menuToggleBtn?.classList.toggle('is-open', open);
  menuToggleBtn?.setAttribute('aria-expanded', String(open));
  if (menuTriggerLabel) menuTriggerLabel.textContent = open ? 'Close' : 'Menu';
  if (!topLine || !botLine) return;

  const dur = prefersReducedMotion.matches ? 0 : 0.34;
  if (open) {
    gsap.to(topLine, { y: 4, rotation: 45, duration: dur, ease: 'power3.out' });
    gsap.to(botLine, { y: -3.5, rotation: -45, width: 18, duration: dur, ease: 'power3.out' });
  } else {
    gsap.to(topLine, { y: 0, rotation: 0, duration: dur, ease: 'power3.out' });
    gsap.to(botLine, { y: 0, rotation: 0, clearProps: 'width', duration: dur, ease: 'power3.out' });
  }
}

function openMenu() {
  if (!navOverlay || menuOpen) return;
  menuOpen = true;
  if (menuTimeline) {
    menuTimeline.kill();
    menuTimeline = null;
  }

  navOverlay.hidden = false;
  animateMenuIcon(true);

  const activeLink = navAnchors.find((a) => a.dataset.viewTarget === viewIds[currentIndex]);
  setOverlayPreview(activeLink);

  if (prefersReducedMotion.matches) {
    gsap.set(navOverlay, { opacity: 1 });
    activeLink?.focus();
    return;
  }

  const links = navOverlay.querySelectorAll('.ov-link');
  const reveals = navOverlay.querySelectorAll('.ov-reveal');
  const draws = navOverlay.querySelectorAll('.ov-draw');
  const stars = navOverlay.querySelectorAll('.ov-star');
  const kicker = navOverlay.querySelector('.nav-overlay-col-main .ov-kicker');

  const tl = gsap.timeline({
    onComplete: () => {
      menuTimeline = null;
      activeLink?.focus();
    },
  });

  tl.fromTo(navOverlay, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out' }, 0);
  if (kicker) tl.fromTo(kicker, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.08);
  if (draws.length) {
    tl.fromTo(draws, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 1.0, stagger: 0.07, ease: 'power3.inOut' }, 0.06);
  }
  if (stars.length) {
    tl.fromTo(stars, { scale: 0, opacity: 0, transformOrigin: 'center center' }, { scale: 1, opacity: 0.4, duration: 0.45, stagger: 0.1, ease: 'back.out(2)' }, 0.45);
  }
  if (links.length) {
    tl.fromTo(
      links,
      { y: 42, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.56, stagger: 0.048, ease: 'power3.out', clearProps: 'transform,opacity' },
      0.1
    );
  }
  if (reveals.length) {
    tl.fromTo(
      reveals,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.48, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' },
      0.22
    );
  }

  menuTimeline = tl;
}

function closeMenu(returnFocus = false) {
  if (!navOverlay || !menuOpen) return;
  menuOpen = false;
  if (menuTimeline) {
    menuTimeline.kill();
    menuTimeline = null;
  }

  animateMenuIcon(false);

  if (prefersReducedMotion.matches) {
    navOverlay.hidden = true;
    if (returnFocus) menuToggleBtn?.focus();
    return;
  }

  const links = navOverlay.querySelectorAll('.ov-link');
  const reveals = navOverlay.querySelectorAll('.ov-reveal');

  const tl = gsap.timeline({
    onComplete: () => {
      navOverlay.hidden = true;
      gsap.set([navOverlay, ...links, ...reveals], { clearProps: 'opacity,transform' });
      menuTimeline = null;
      if (returnFocus) menuToggleBtn?.focus();
    },
  });

  tl.to([...links, ...reveals], { y: -14, opacity: 0, duration: 0.2, stagger: 0.015, ease: 'power2.in' }, 0);
  tl.to(navOverlay, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 0.06);
  menuTimeline = tl;
}

menuToggleBtn?.addEventListener('click', () => (menuOpen ? closeMenu(true) : openMenu()));
headerChapterBtn?.addEventListener('click', () => (menuOpen ? closeMenu(true) : openMenu()));

// Hover / focus live theorem preview inside the editorial overlay
navAnchors.forEach((link) => {
  const preview = () => {
    setOverlayPreview(link);
    if (!prefersReducedMotion.matches && ovPreviewFormula) {
      gsap.fromTo(ovPreviewFormula, { opacity: 0.35, y: 4 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' });
    }
  };
  link.addEventListener('pointerenter', preview);
  link.addEventListener('focus', preview);
});

// Clicking empty backdrop closes the overlay cleanly
navOverlay?.addEventListener('click', (e) => {
  if (e.target === navOverlay) closeMenu(true);
});

function updateNavAndDockUI(index: number) {
  const id = viewIds[index];
  const total = viewIds.length;
  const prevIdx = (index - 1 + total) % total;
  const nextIdx = (index + 1) % total;
  const numStr = String(index + 1).padStart(2, '0');
  const titleStr = viewEls[index]?.dataset.title || id;

  navAnchors.forEach((a) => {
    const active = a.dataset.viewTarget === id;
    a.classList.toggle('active', active);
    a.setAttribute('aria-selected', String(active));
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  if (headerChapterIdx) headerChapterIdx.textContent = numStr;
  if (headerChapterName) headerChapterName.textContent = titleStr;
  if (!prefersReducedMotion.matches && headerChapterBtn) {
    gsap.fromTo(headerChapterBtn, { opacity: 0.4, y: -4 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' });
  }

  dockDots.forEach((dot) => {
    const active = dot.dataset.viewTarget === id;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-selected', String(active));
  });

  if (dockCounter) {
    dockCounter.textContent = `${numStr} / ${String(total).padStart(2, '0')}`;
  }
  if (dockPrevLabel) dockPrevLabel.textContent = viewEls[prevIdx]?.dataset.title || viewIds[prevIdx];
  if (dockNextLabel) dockNextLabel.textContent = viewEls[nextIdx]?.dataset.title || viewIds[nextIdx];
}

// Panoramic math sky & rotating astrolabe orbits synchronized to active chapter
function shiftCosmos(index: number, immediate: boolean) {
  const dur = immediate || prefersReducedMotion.matches ? 0 : 1.0;
  const orbitsGroup = document.querySelector('.bg-orbits-group');
  const backLayer = document.querySelector('.math-layer-back');
  const frontLayer = document.querySelector('.math-layer-front');

  if (orbitsGroup) {
    gsap.to(orbitsGroup, {
      rotation: index * 14,
      svgOrigin: '800 500',
      duration: dur,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  }
  if (backLayer) {
    gsap.to(backLayer, { x: -index * 26, duration: dur, ease: 'power3.out', overwrite: 'auto' });
  }
  if (frontLayer) {
    gsap.to(frontLayer, { x: -index * 44, duration: dur * 1.08, ease: 'power3.out', overwrite: 'auto' });
  }
}

function animateViewContent(viewEl: HTMLElement, dir: number) {
  if (prefersReducedMotion.matches) return null;
  const ghost = viewEl.querySelector('.ghost');
  const tag = viewEl.querySelector('.section-tag');
  const heading = viewEl.querySelector('h2');
  const items = viewEl.querySelectorAll('.anim-item');
  const chips = viewEl.querySelectorAll('.anim-chip');

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (ghost) {
    gsap.set(ghost, { xPercent: -50 });
    tl.fromTo(ghost, { x: dir * 64, opacity: 0 }, { x: 0, opacity: 0.95, duration: 0.85 }, 0.02);
  }
  if (tag) {
    tl.fromTo(tag, { x: dir * 18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45 }, 0.06);
  }
  if (heading) {
    tl.fromTo(heading, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.58 }, 0.1);
  }
  if (items.length) {
    tl.fromTo(
      items,
      { y: 26, opacity: 0, scale: 0.985 },
      { y: 0, opacity: 1, scale: 1, duration: 0.62, stagger: 0.08, clearProps: 'transform' },
      0.16
    );
  }
  if (chips.length) {
    tl.fromTo(
      chips,
      { y: 14, opacity: 0, scale: 0.93 },
      { y: 0, opacity: 1, scale: 1, duration: 0.42, stagger: 0.018, ease: 'power2.out', clearProps: 'transform' },
      0.16
    );
  }
  return tl;
}

function setInactiveState(el: HTMLElement) {
  el.classList.remove('is-active');
  el.setAttribute('aria-hidden', 'true');
  el.inert = true;
}

function setActiveState(el: HTMLElement) {
  el.classList.add('is-active');
  el.setAttribute('aria-hidden', 'false');
  el.inert = false;
  el.scrollTop = 0;
}

interface GoToOptions {
  force?: boolean;
  immediate?: boolean;
  updateHash?: boolean;
  dir?: number;
}

function goToView(targetId: string, opts: GoToOptions = {}) {
  const nextIdx = viewIds.indexOf(targetId);
  if (nextIdx === -1) return;
  if (nextIdx === currentIndex && !opts.force) {
    if (menuOpen) closeMenu(false);
    return;
  }

  const prevIdx = currentIndex;
  const fromEl = viewEls[prevIdx];
  const toEl = viewEls[nextIdx];
  const dir = typeof opts.dir === 'number' ? opts.dir : nextIdx >= prevIdx ? 1 : -1;

  currentIndex = nextIdx;
  if (menuOpen) closeMenu(false);

  if (opts.updateHash !== false) {
    const hash = `#${targetId}`;
    if (location.hash !== hash && history.pushState) {
      history.pushState({ view: targetId }, '', hash);
    }
  }

  updateNavAndDockUI(nextIdx);
  shiftCosmos(nextIdx, Boolean(opts.immediate));

  if (activeTransition) {
    activeTransition.kill();
    activeTransition = null;
    viewEls.forEach((v, i) => {
      if (i !== nextIdx && i !== prevIdx) {
        setInactiveState(v);
        gsap.set(v, { clearProps: 'opacity,transform,visibility' });
      }
    });
  }

  if (prefersReducedMotion.matches || opts.immediate || fromEl === toEl) {
    viewEls.forEach((v, i) => {
      if (i === nextIdx) {
        setActiveState(v);
        gsap.set(v, { autoAlpha: 1, x: 0, scale: 1 });
      } else {
        setInactiveState(v);
        gsap.set(v, { autoAlpha: 0, x: 0, scale: 1 });
      }
    });
    if (targetId === 'home' && !heroBooted) runHeroIntro();
    return;
  }

  setActiveState(toEl);
  gsap.set(toEl, { autoAlpha: 0, x: dir * 48, scale: 0.985, zIndex: 3 });
  gsap.set(fromEl, { zIndex: 2 });

  const master = gsap.timeline({
    onComplete: () => {
      setInactiveState(fromEl);
      gsap.set(fromEl, { autoAlpha: 0, x: 0, scale: 1, zIndex: 1 });
      gsap.set(toEl, { clearProps: 'transform', zIndex: 2 });
      activeTransition = null;
    },
  });

  master.to(fromEl, { autoAlpha: 0, x: -dir * 42, scale: 0.985, duration: 0.34, ease: 'power2.in' }, 0);
  master.to(toEl, { autoAlpha: 1, x: 0, scale: 1, duration: 0.54, ease: 'power3.out' }, 0.14);

  if (targetId === 'home') {
    if (!heroBooted) {
      master.call(() => runHeroIntro(), [], 0.16);
    } else {
      const emblem = toEl.querySelector('.hero-emblem svg');
      if (emblem) {
        master.fromTo(emblem, { rotation: -dir * 8, scale: 0.96 }, { rotation: 0, scale: 1, duration: 0.7, ease: 'power3.out' }, 0.16);
      }
    }
  } else {
    const innerTl = animateViewContent(toEl, dir);
    if (innerTl) master.add(innerTl, 0.18);
  }

  activeTransition = master;
}

function stepView(delta: number) {
  const total = viewIds.length;
  const targetIdx = (currentIndex + delta + total) % total;
  goToView(viewIds[targetIdx], { dir: delta });
}

document.querySelectorAll<HTMLElement>('[data-view-target]').forEach((el) => {
  el.addEventListener('click', (e) => {
    const target = el.dataset.viewTarget;
    if (!target || !viewMap.has(target)) return;
    e.preventDefault();
    goToView(target);
  });
});

dockPrevBtn?.addEventListener('click', () => stepView(-1));
dockNextBtn?.addEventListener('click', () => stepView(1));

// Keyboard navigation: Esc closes menu, M toggles menu, Left/Right arrows & 1-7 jump
document.addEventListener('keydown', (e) => {
  const palette = document.getElementById('palette');
  if (palette && !palette.hidden) return;
  if (e.key === 'Escape' && menuOpen) {
    e.preventDefault();
    closeMenu(true);
    return;
  }
  const active = document.activeElement as HTMLElement | null;
  const tag = active?.tagName.toLowerCase() ?? '';
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || active?.isContentEditable) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  if (e.key.toLowerCase() === 'm') {
    e.preventDefault();
    menuOpen ? closeMenu(true) : openMenu();
    return;
  }
  if (menuOpen) return;

  if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepView(1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepView(-1);
  } else if (e.key >= '1' && e.key <= String(viewIds.length)) {
    const idx = parseInt(e.key, 10) - 1;
    if (viewIds[idx]) {
      e.preventDefault();
      goToView(viewIds[idx]);
    }
  }
});

// Touch horizontal swipe navigation
const stageEl = document.querySelector('.stage');
if (stageEl) {
  let startX = 0;
  let startY = 0;
  let tracking = false;
  stageEl.addEventListener(
    'touchstart',
    (e) => {
      const te = e as TouchEvent;
      if (te.touches.length !== 1) return;
      startX = te.touches[0].clientX;
      startY = te.touches[0].clientY;
      tracking = true;
    },
    { passive: true }
  );
  stageEl.addEventListener(
    'touchend',
    (e) => {
      const te = e as TouchEvent;
      if (!tracking || !te.changedTouches.length) return;
      tracking = false;
      const dx = te.changedTouches[0].clientX - startX;
      const dy = te.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepView(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );
}

window.addEventListener('popstate', () => {
  const hashId = location.hash.replace(/^#/, '');
  goToView(viewMap.has(hashId) ? hashId : 'home', { updateHash: false });
});

// ==========================================================================
// 2. Hero Master GSAP Entrance Timeline (DrawSVG + TextPlugin)
// ==========================================================================
function runHeroIntro() {
  heroBooted = true;
  const heroTerm = document.querySelector('.hero-term');
  const heroEmblem = document.querySelector('.hero-emblem');
  const typingEl = document.getElementById('typing');
  const prompt1 = document.getElementById('boot-prompt-1');
  const prompt2 = document.getElementById('boot-prompt-2');
  const cmd1 = document.getElementById('boot-cmd-1');
  const cmd2 = document.getElementById('boot-cmd-2');
  const homeHeading = document.getElementById('home-heading');
  const flourishPath = document.querySelector('.flourish-path');
  const flourishDots = document.querySelectorAll('.flourish-dot');
  const heroSubtitle = heroTerm?.querySelector('.subtitle');
  const heroCtaBtns = heroTerm?.querySelectorAll('.hero-cta .btn') ?? [];
  const marquee = document.querySelector('.marquee');

  heroTerm?.classList.add('booted');

  if (prefersReducedMotion.matches) {
    if (cmd1) cmd1.textContent = 'whoami';
    if (cmd2) cmd2.textContent = 'cat focus.txt';
    prompt1?.classList.add('done');
    prompt2?.classList.add('done');
    return;
  }

  if (heroEmblem) gsap.set(heroEmblem, { xPercent: -50, yPercent: -50 });

  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (heroEmblem) {
    const rings = heroEmblem.querySelectorAll('.emblem-ring');
    const orbit = heroEmblem.querySelector('.emblem-orbit');
    const axes = heroEmblem.querySelectorAll('.emblem-axis');
    const arrows = heroEmblem.querySelectorAll('.emblem-arrow');
    const labels = heroEmblem.querySelectorAll('.emblem-label');
    const nodes = heroEmblem.querySelectorAll('.emblem-node');
    const stars = heroEmblem.querySelectorAll('.emblem-star');
    const grid = heroEmblem.querySelector('.emblem-grid');

    if (grid) heroTl.from(grid, { opacity: 0, duration: 1.0 }, 0.05);
    if (rings.length) heroTl.from(rings, { drawSVG: '0% 0%', duration: 1.35, stagger: 0.1, ease: 'power3.inOut' }, 0);
    if (orbit) heroTl.from(orbit, { drawSVG: '50% 50%', duration: 1.25, ease: 'power2.inOut' }, 0.2);
    if (axes.length) heroTl.from(axes, { drawSVG: '0% 0%', duration: 0.95, stagger: 0.1, ease: 'power3.out' }, 0.22);
    if (arrows.length) heroTl.from(arrows, { opacity: 0, scale: 0.4, transformOrigin: 'center center', duration: 0.4, stagger: 0.08, ease: 'back.out(2)' }, 0.8);
    if (labels.length) heroTl.from(labels, { opacity: 0, y: 6, duration: 0.45, stagger: 0.08 }, 0.84);
    if (nodes.length) heroTl.from(nodes, { opacity: 0, scale: 0, transformOrigin: 'center center', duration: 0.45, stagger: 0.1, ease: 'back.out(2.4)' }, 0.78);
    if (stars.length) {
      heroTl.from(stars, { opacity: 0, scale: 0, rotation: -45, transformOrigin: 'center center', duration: 0.55, stagger: 0.08, ease: 'back.out(2)' }, 0.72);
      stars.forEach((star, idx) => {
        gsap.to(star, {
          opacity: 0.74,
          scale: 1.18,
          transformOrigin: 'center center',
          duration: 2.4 + idx * 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.4 + idx * 0.3,
        });
      });
    }
    const emblemSvg = heroEmblem.querySelector('svg');
    if (emblemSvg) {
      gsap.to(emblemSvg, { scale: 1.022, duration: 9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }
  }

  if (heroTerm) {
    heroTl.from(heroTerm, { y: 22, scale: 0.975, opacity: 0, duration: 0.72 }, 0.08);

    if (typingEl) {
      const greeting = typingEl.textContent?.trim() || 'Hello, World!';
      typingEl.textContent = '';
      heroTl.to(typingEl, { duration: 0.26, text: { value: greeting }, ease: 'none' }, 0.2);
    }
    if (prompt1 && cmd1) {
      gsap.set(prompt1, { opacity: 0, y: 6 });
      heroTl.to(prompt1, { opacity: 1, y: 0, duration: 0.15, onStart: () => prompt1.classList.add('live') }, 0.46);
      heroTl.to(cmd1, { duration: 0.18, text: { value: 'whoami' }, ease: 'none' }, 0.5);
      heroTl.call(() => { prompt1.classList.remove('live'); prompt1.classList.add('done'); }, [], 0.7);
    }
    if (homeHeading) {
      heroTl.from(homeHeading, { y: 18, opacity: 0, duration: 0.58, clearProps: 'transform' }, 0.68);
    }
    if (flourishPath) {
      if (flourishDots[0]) heroTl.from(flourishDots[0], { scale: 0, opacity: 0, transformOrigin: 'center center', duration: 0.22, ease: 'back.out(2.5)' }, 0.8);
      heroTl.from(flourishPath, { drawSVG: '0% 0%', duration: 0.65, ease: 'power2.inOut' }, 0.82);
      if (flourishDots[1]) heroTl.from(flourishDots[1], { scale: 0, opacity: 0, transformOrigin: 'center center', duration: 0.26, ease: 'back.out(2.5)' }, 1.4);
    }
    if (prompt2 && cmd2) {
      gsap.set(prompt2, { opacity: 0, y: 6 });
      heroTl.to(prompt2, { opacity: 1, y: 0, duration: 0.15, onStart: () => prompt2.classList.add('live') }, 0.9);
      heroTl.to(cmd2, { duration: 0.22, text: { value: 'cat focus.txt' }, ease: 'none' }, 0.94);
      heroTl.call(() => { prompt2.classList.remove('live'); prompt2.classList.add('done'); }, [], 1.18);
    }
    if (heroSubtitle) heroTl.from(heroSubtitle, { y: 14, opacity: 0, duration: 0.48 }, 1.15);
    if (heroCtaBtns.length) {
      heroTl.from(heroCtaBtns, { y: 12, opacity: 0, duration: 0.44, stagger: 0.08, clearProps: 'transform' }, 1.26);
    }
    if (marquee) {
      heroTl.from(marquee, { opacity: 0, y: 10, duration: 0.5 }, 1.38);
    }
  }
}

// ==========================================================================
// 3. Ambient GSAP World (Orbs, Diagrams, Marquee, Magnetic Controls)
// ==========================================================================
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from(['.corner-left', '.corner-right'], { y: -18, opacity: 0, duration: 0.72, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' });
  gsap.from('.chapter-dock', { y: 24, opacity: 0, duration: 0.78, ease: 'power3.out', delay: 0.15, clearProps: 'transform' });

  gsap.to('.orb-1', { x: 55, y: 38, scale: 1.12, duration: 15, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.to('.orb-2', { x: -48, y: 42, scale: 1.09, duration: 18, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: -4 });
  gsap.to('.orb-3', { x: 42, y: -36, scale: 1.1, duration: 20, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: -9 });

  const mathItems = Array.from(document.querySelectorAll<HTMLElement>('.math-item'));
  mathItems.forEach((el, idx) => {
    const inner = el.firstElementChild;
    if (inner) {
      gsap.to(inner, {
        y: (idx % 2 === 0 ? -1 : 1) * (5 + (idx % 4) * 1.6),
        rotation: (idx % 2 === 0 ? 1 : -1) * 1.1,
        duration: 5.5 + (idx % 5) * 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: -(idx * 0.7),
      });
    }
    if (el.classList.contains('math-diagram')) {
      const shapes = el.querySelectorAll('circle, line, path, rect');
      const texts = el.querySelectorAll('text');
      if (shapes.length) {
        gsap.from(shapes, { drawSVG: '0% 0%', duration: 1.35, stagger: 0.06, ease: 'power2.inOut', delay: 0.2 + idx * 0.1 });
      }
      if (texts.length) {
        gsap.from(texts, { opacity: 0, duration: 0.5, delay: 0.9 + idx * 0.1 });
      }
    }
  });

  document.querySelectorAll('.math-sparkle').forEach((sp, i) => {
    gsap.fromTo(
      sp,
      { opacity: 0.18, scale: 0.82 },
      { opacity: 0.72, scale: 1.22, rotation: 18, duration: 3.2 + (i % 4) * 0.85, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: i * 0.45 }
    );
  });

  const marqueeTrack = document.querySelector('.marquee-track');
  const marqueeWrap = document.querySelector('.marquee');
  if (marqueeTrack) {
    const marqueeTween = gsap.to(marqueeTrack, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
    if (marqueeWrap) {
      marqueeWrap.addEventListener('pointerenter', () => gsap.to(marqueeTween, { timeScale: 0.22, duration: 0.6, ease: 'power2.out' }));
      marqueeWrap.addEventListener('pointerleave', () => gsap.to(marqueeTween, { timeScale: 1, duration: 0.6, ease: 'power2.out' }));
    }
  }

  if (window.matchMedia('(pointer: fine)').matches) {
    const heroEmblem = document.querySelector('.hero-emblem');
    if (heroEmblem) {
      const moveX = gsap.quickTo(heroEmblem, 'x', { duration: 0.9, ease: 'power3.out' });
      const moveY = gsap.quickTo(heroEmblem, 'y', { duration: 0.9, ease: 'power3.out' });
      window.addEventListener(
        'pointermove',
        (e) => {
          if (currentIndex !== 0) return;
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          moveX(nx * 18);
          moveY(ny * 14);
        },
        { passive: true }
      );
    }

    if (mathItems.length) {
      let mx = -9999;
      let my = -9999;
      let ticking = false;
      const updateMathGlow = () => {
        const radius = 320;
        for (const el of mathItems) {
          const r = el.getBoundingClientRect();
          const dist = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
          const boost = dist < radius ? (1 - dist / radius) * 0.34 : 0;
          el.style.setProperty('--boost', boost.toFixed(3));
        }
        ticking = false;
      };
      window.addEventListener(
        'pointermove',
        (e) => {
          mx = e.clientX;
          my = e.clientY;
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateMathGlow);
          }
        },
        { passive: true }
      );
    }

    document.querySelectorAll<HTMLElement>('.btn, .social-btn, .dock-btn, .cmdk-trigger, .menu-trigger').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
      const strength = 0.14;
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo(Math.max(-7, Math.min(7, (e.clientX - (r.left + r.width / 2)) * strength)));
        yTo(Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * strength)));
      });
      btn.addEventListener('pointerleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' });
      });
    });
  }
});

// ==========================================================================
// 4. Spotlight, Copy Email, Composer, Command Palette, Stardust Canvas
// ==========================================================================
document.querySelectorAll<HTMLElement>('.spotlight').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

const copyBtn = document.getElementById('copy-email');
if (copyBtn && navigator.clipboard) {
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      const orig = copyBtn.textContent;
      copyBtn.textContent = 'Copied ✓';
      if (!prefersReducedMotion.matches) {
        gsap.fromTo(copyBtn, { scale: 0.94 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
      }
      setTimeout(() => { copyBtn.textContent = orig; }, 1600);
    } catch {
      copyBtn.textContent = SITE.email;
    }
  });
}

const composeForm = document.getElementById('compose-form');
composeForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const subject = (document.getElementById('compose-subject') as HTMLInputElement | null)?.value.trim() ?? '';
  const body = (document.getElementById('compose-body') as HTMLTextAreaElement | null)?.value.trim() ?? '';
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  window.location.href = `mailto:${SITE.email}${query ? `?${query}` : ''}`;
});

// Command Palette (Ctrl/⌘+K)
(function commandPalette() {
  const backdrop = document.getElementById('palette');
  const panel = backdrop?.querySelector('.palette');
  const input = document.getElementById('palette-input') as HTMLInputElement | null;
  const list = document.getElementById('palette-list');
  const trigger = document.getElementById('cmdk-btn');
  if (!backdrop || !input || !list) return;

  const actions = [
    { key: '01', label: 'Home', run: () => goToView('home') },
    { key: '02', label: 'About', run: () => goToView('about') },
    { key: '03', label: 'Skills', run: () => goToView('skills') },
    { key: '04', label: 'Projects', run: () => goToView('projects') },
    { key: '05', label: 'Volunteering', run: () => goToView('volunteering') },
    { key: '06', label: 'Services', run: () => goToView('services') },
    { key: '07', label: 'Contact', run: () => goToView('contact') },
    { key: 'open', label: 'GitHub profile', run: () => window.open(SITE.github, '_blank', 'noopener') },
    { key: 'open', label: 'LinkedIn profile', run: () => window.open(SITE.linkedin, '_blank', 'noopener') },
    { key: 'copy', label: 'Copy email', run: () => navigator.clipboard?.writeText(SITE.email) },
  ];
  let filtered = actions.slice();
  let selected = 0;

  function render() {
    if (!list) return;
    list.innerHTML = '';
    filtered.forEach((a, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === selected));
      const k = document.createElement('span');
      k.className = 'p-key';
      k.textContent = a.key;
      li.append(k, document.createTextNode(a.label));
      li.addEventListener('click', () => run(i));
      li.addEventListener('mousemove', () => {
        if (selected !== i) { selected = i; render(); }
      });
      list.append(li);
    });
  }
  function open() {
    if (!backdrop || !input) return;
    if (menuOpen) closeMenu(false);
    backdrop.hidden = false;
    input.value = '';
    filtered = actions.slice();
    selected = 0;
    render();
    if (panel && !prefersReducedMotion.matches) {
      gsap.killTweensOf([backdrop, panel]);
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      gsap.fromTo(panel, { opacity: 0, y: -14, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' });
    }
    input.focus();
  }
  function close() {
    if (!backdrop) return;
    if (panel && !prefersReducedMotion.matches && !backdrop.hidden) {
      gsap.to(panel, { opacity: 0, y: -8, scale: 0.97, duration: 0.16, ease: 'power2.in' });
      gsap.to(backdrop, {
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
        onComplete: () => {
          backdrop.hidden = true;
          gsap.set([backdrop, panel], { clearProps: 'opacity,transform' });
          trigger?.focus();
        },
      });
    } else {
      backdrop.hidden = true;
      trigger?.focus();
    }
  }
  function run(i: number) {
    const a = filtered[i];
    close();
    a?.run();
  }
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    filtered = actions.filter((a) => `${a.key} ${a.label}`.toLowerCase().includes(q));
    selected = 0;
    render();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); selected = Math.min(selected + 1, filtered.length - 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selected = Math.max(selected - 1, 0); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(selected); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  trigger?.addEventListener('click', open);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      backdrop.hidden ? open() : close();
    }
  });
})();

// Silver Stardust & 4-Pointed Sparkles Canvas synced to gsap.ticker
(function stardustCanvas() {
  if (prefersReducedMotion.matches) return;
  const canvas = document.getElementById('particles') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const COLORS = ['255,255,255', '226,232,244', '188,196,214'];
  let w = 0;
  let h = 0;

  interface Particle {
    x: number; y: number; r: number; vy: number; vx: number;
    a: number; tw: number; ts: number; star: boolean; c: string;
  }
  let parts: Particle[] = [];

  function spawn(anywhere: boolean): Particle {
    const isStar = Math.random() < 0.15;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 16,
      r: isStar ? 2.4 + Math.random() * 3.2 : 0.5 + Math.random() * 1.4,
      vy: 0.08 + Math.random() * 0.25,
      vx: (Math.random() - 0.5) * 0.12,
      a: isStar ? 0.18 + Math.random() * 0.34 : 0.12 + Math.random() * 0.42,
      tw: Math.random() * Math.PI * 2,
      ts: 0.006 + Math.random() * 0.018,
      star: isStar,
      c: COLORS[(Math.random() * COLORS.length) | 0],
    };
  }

  function drawStar(x: number, y: number, r: number, color: string, alpha: number) {
    if (!ctx) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    const inner = r * 0.22;
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(inner, -inner, r, 0);
    ctx.quadraticCurveTo(inner, inner, 0, r);
    ctx.quadraticCurveTo(-inner, inner, -r, 0);
    ctx.quadraticCurveTo(-inner, -inner, 0, -r);
    ctx.closePath();
    ctx.fillStyle = `rgba(${color},${alpha.toFixed(3)})`;
    ctx.fill();
    ctx.restore();
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(100, Math.floor((w * h) / 17000));
    parts = Array.from({ length: n }, () => spawn(true));
  }

  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });

  function tick() {
    if (!running || !ctx) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.tw += p.ts;
      p.x += p.vx + Math.sin(p.tw * 0.6) * 0.07;
      p.y -= p.vy;
      if (p.y < -16 || p.x < -16 || p.x > w + 16) Object.assign(p, spawn(false));
      const alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
      if (p.star) drawStar(p.x, p.y, p.r, p.c, alpha);
      else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = `rgba(${p.c},${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }
  }

  window.addEventListener('resize', resize);
  resize();
  gsap.ticker.add(tick);
})();

// ==========================================================================
// 5. Initialize Active View from URL Hash
// ==========================================================================
const initialHash = location.hash.replace(/^#/, '');
const initialId = viewMap.has(initialHash) ? initialHash : 'home';
goToView(initialId, { force: true, immediate: true, updateHash: false });
