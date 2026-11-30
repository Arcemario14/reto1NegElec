/* ==========================================================================
   PIL ANDINA BOLIVIA — INTERACTIVIDAD Y ANIMACIONES (GSAP 3 + VANILLA JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ------------------------------------------------------------------------
     1. INICIALIZAR LUCIDE ICONS (24px, grosor 1.5px)
     ------------------------------------------------------------------------ */
  if (typeof window.lucide !== 'undefined') {
    window.lucide.createIcons({
      attrs: {
        'stroke-width': 1.5,
      },
    });
  }

  /* Año actual en el footer */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER (88px -> 64px + GLASS BLUR TRAS 80px DE SCROLL)
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');

  const updateHeaderState = () => {
    if (!header) return;
    const scrolled = window.scrollY > 80;
    header.classList.toggle('is-scrolled', scrolled);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     3. SCROLLSPY NAVIGATION (DESKTOP + MÓVIL)
     ------------------------------------------------------------------------ */
  const sectionIds = ['inicio', 'productos', 'nosotros', 'nutricion', 'contacto'];
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const allNavLinks = document.querySelectorAll('.nav-link[data-section], .mobile-nav-link[data-section]');

  const setActiveNav = (activeId) => {
    allNavLinks.forEach((link) => {
      const isMatch = link.dataset.section === activeId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const updateScrollspy = () => {
    const scrollPos = window.scrollY + 140;
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

    if (nearBottom) {
      setActiveNav('contacto');
      return;
    }

    let currentId = sectionIds[0];
    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }
    setActiveNav(currentId);
  };

  updateScrollspy();
  window.addEventListener('scroll', updateScrollspy, { passive: true });

  /* ------------------------------------------------------------------------
     4. MENÚ MÓVIL OVERLAY A PANTALLA COMPLETA (ANIMACIÓN ESCALONADA)
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const openMobileMenu = () => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');

    if (hasGSAP && !prefersReducedMotion) {
      gsap.killTweensOf(mobileNavItems);
      gsap.fromTo(
        mobileNavItems,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.06,
          ease: 'power3.out',
          delay: 0.08,
        }
      );
    } else {
      mobileNavItems.forEach((item) => {
        item.style.opacity = '1';
        item.style.transform = 'none';
      });
    }

    if (menuClose) {
      menuClose.focus();
    }
  };

  const closeMobileMenu = () => {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', openMobileMenu);
  }

  if (menuClose) {
    menuClose.addEventListener('click', closeMobileMenu);
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
      if (menuToggle) menuToggle.focus();
    }
  });

  /* ------------------------------------------------------------------------
     5. ANIMACIONES GSAP: TEXT REVEAL, SCROLL REVEAL Y COUNT-UP STATS
     ------------------------------------------------------------------------ */
  const runCountUpImmediate = () => {
    document.querySelectorAll('.stat-number').forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const prefix = el.dataset.prefix || '';
      el.textContent = `${prefix}${target}`;
    });
  };

  if (hasGSAP && !prefersReducedMotion) {
    // 5.1 Hero Text Reveal palabra por palabra desde abajo con máscara (60ms stagger)
    const heroWords = document.querySelectorAll('.hero-title .word');
    const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTimeline
      .from(heroWords, {
        yPercent: 115,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
      })
      .from(
        ['.hero-subtitle', '.hero-cta-group', '.social-proof'],
        {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
        },
        '-=0.3'
      )
      .from(
        '.hero-media-frame',
        {
          y: 24,
          opacity: 0,
          duration: 0.7,
        },
        '-=0.5'
      )
      .from(
        '.hero-float-card',
        {
          y: 16,
          opacity: 0,
          scale: 0.96,
          duration: 0.5,
          stagger: 0.12,
        },
        '-=0.35'
      );

    if (hasScrollTrigger) {
      // 5.2 Scroll Reveal: Bento Grid Cards (fade-in subiendo 24px, stagger 80ms)
      const bentoCards = gsap.utils.toArray('.reveal-card');
      if (bentoCards.length) {
        gsap.from(bentoCards, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.bento-grid',
            start: 'top 84%',
            once: true,
          },
        });
      }

      // 5.3 Scroll Reveal: Bloques Zigzag (fade-in subiendo 24px, stagger 80ms)
      const zigzagRows = gsap.utils.toArray('.reveal-zigzag');
      zigzagRows.forEach((row) => {
        const children = row.querySelectorAll('.zigzag-media, .zigzag-content');
        gsap.from(children, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: row,
            start: 'top 84%',
            once: true,
          },
        });
      });

      // 5.4 Count-up Stats (0 -> valor final en 1.5s al entrar al viewport)
      const statNumbers = document.querySelectorAll('.stat-number');
      const statsBand = document.getElementById('statsBand');

      if (statsBand && statNumbers.length) {
        ScrollTrigger.create({
          trigger: statsBand,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            statNumbers.forEach((el) => {
              const target = Number(el.dataset.target || 0);
              const prefix = el.dataset.prefix || '';
              const counter = { value: 0 };

              gsap.to(counter, {
                value: target,
                duration: 1.5,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = `${prefix}${Math.round(counter.value)}`;
                },
                onComplete: () => {
                  el.textContent = `${prefix}${target}`;
                },
              });
            });
          },
        });
      }
    } else {
      runCountUpImmediate();
    }
  } else {
    // Fallback limpio para prefers-reduced-motion o sin GSAP
    runCountUpImmediate();
  }

  /* ------------------------------------------------------------------------
     6. TABS INTERACTIVAS CON INDICADOR INFERIOR DESLIZANTE (#nutricion)
     ------------------------------------------------------------------------ */
  const tabsNav = document.querySelector('.tabs-nav');
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));
  const tabsIndicator = document.getElementById('tabsIndicator');

  const positionTabsIndicator = (activeBtn) => {
    if (!tabsIndicator || !activeBtn) return;
    const width = activeBtn.offsetWidth;
    const left = activeBtn.offsetLeft;
    tabsIndicator.style.width = `${width}px`;
    tabsIndicator.style.transform = `translateX(${left - 6}px)`;
  };

  const activateTab = (targetBtn) => {
    const targetKey = targetBtn.dataset.tab;

    tabButtons.forEach((btn) => {
      const isSelected = btn === targetBtn;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    tabPanels.forEach((panel) => {
      const isMatch = panel.id === `panel-${targetKey}`;
      panel.classList.toggle('is-active', isMatch);
      panel.hidden = !isMatch;
    });

    positionTabsIndicator(targetBtn);
  };

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => activateTab(btn));

    // Navegación accesible por teclado
    btn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + tabButtons.length) % tabButtons.length;
      tabButtons[nextIndex].focus();
      activateTab(tabButtons[nextIndex]);
    });
  });

  const initialActiveTab = tabButtons.find((btn) => btn.classList.contains('is-active')) || tabButtons[0];
  if (initialActiveTab) {
    positionTabsIndicator(initialActiveTab);
    window.addEventListener('resize', () => {
      const currentActive = tabButtons.find((btn) => btn.classList.contains('is-active'));
      positionTabsIndicator(currentActive);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const currentActive = tabButtons.find((btn) => btn.classList.contains('is-active'));
        positionTabsIndicator(currentActive);
      });
    }
    if (tabsNav) {
      tabsNav.addEventListener('scroll', () => {
        const currentActive = tabButtons.find((btn) => btn.classList.contains('is-active'));
        positionTabsIndicator(currentActive);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. FAQ ACCORDION (SOLO 1 ABIERTA A LA VEZ, ÍCONO + ROTA A X)
     ------------------------------------------------------------------------ */
  const accordionItems = Array.from(document.querySelectorAll('.accordion-item'));

  accordionItems.forEach((item) => {
    const trigger = item.querySelector('.accordion-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isAlreadyOpen = item.classList.contains('is-open');

      // Cerrar todos los ítems primero
      accordionItems.forEach((otherItem) => {
        otherItem.classList.remove('is-open');
        const otherTrigger = otherItem.querySelector('.accordion-trigger');
        if (otherTrigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
        }
      });

      // Abrir solo el seleccionado si no estaba abierto
      if (!isAlreadyOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
});
