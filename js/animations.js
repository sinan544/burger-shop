/**
 * ==========================================================================
 * SMASHHOUSE — GSAP 3 + SCROLLTRIGGER ANIMATIONS (animations.js)
 * Handles preloader, hero drop-in timeline, pinned exploded-view burger,
 * parallax particles, split-text headings, horizontal gallery, counters,
 * navbar shrink, and scroll progress bar.
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preloader = document.getElementById('preloader');

  // Dismiss preloader gracefully
  const hidePreloader = () => {
    if (!preloader) return;
    if (typeof gsap !== 'undefined' && !prefersReducedMotion) {
      gsap.to(preloader, {
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => {
          preloader.style.display = 'none';
          initPageAnimations();
        }
      });
    } else {
      preloader.style.display = 'none';
      initPageAnimations();
    }
  };

  // Bounce preloader burger briefly before revealing page
  if (typeof gsap !== 'undefined' && preloader && !prefersReducedMotion) {
    gsap.from('.preloader-burger > div', {
      y: -30,
      opacity: 0,
      duration: 0.35,
      stagger: 0.06,
      ease: 'bounce.out',
      onComplete: () => setTimeout(hidePreloader, 250)
    });
  } else {
    hidePreloader();
  }

  function initPageAnimations() {
    if (typeof gsap === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // 1. Scroll Progress Bar & Navbar Shrink & Back-to-Top Visibility
    const progressBar = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      if (progressBar) progressBar.style.width = `${pct}%`;

      if (navbar) navbar.classList.toggle('scrolled', scrollTop > 40);
      if (backToTop) backToTop.classList.toggle('visible', scrollTop > 450);
    }, { passive: true });

    if (prefersReducedMotion) return;

    // 2. Hero Entrance Timeline (Burger layers drop in with elastic bounce)
    const heroSection = document.getElementById('hero-section');
    if (heroSection) {
      const layers = gsap.utils.toArray('.burger-layer');
      const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      introTl
        .from('#hero-copy .eyebrow-tag', { y: 20, opacity: 0, duration: 0.45 })
        .from('#hero-copy .hero-title', { y: 35, opacity: 0, duration: 0.55 }, '-=0.25')
        .from('#hero-copy .hero-subtitle', { y: 20, opacity: 0, duration: 0.45 }, '-=0.3')
        .from('#hero-copy .hero-cta-group', { y: 20, opacity: 0, duration: 0.45 }, '-=0.25')
        // Drop burger layers from bottom to top with bounce
        .from(layers.slice().reverse(), {
          y: -260,
          opacity: 0,
          scale: 0.85,
          duration: 0.75,
          stagger: 0.09,
          ease: 'bounce.out'
        }, '-=0.5');

      // Subtle continuous idle float on the whole burger stack
      gsap.to('#burger-stack', {
        y: -10,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      // 3. Pinned ScrollTrigger Exploded-View Burger Dissection
      const explodeTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#hero-section',
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 1,
          anticipatePin: 1
        }
      });

      // Phase A: Separate layers vertically + slight rotation + reveal ingredient callouts
      explodeTl
        .to('.layer-top-bun',    { y: -215, rotation: -6, duration: 1 }, 0)
        .to('.layer-lettuce',    { y: -130, rotation: 5,  duration: 1 }, 0)
        .to('.layer-tomato',     { y: -45,  rotation: -4, duration: 1 }, 0)
        .to('.layer-cheese',     { y: 40,   rotation: 4,  duration: 1 }, 0)
        .to('.layer-patty',      { y: 125,  rotation: -5, duration: 1 }, 0)
        .to('.layer-bottom-bun', { y: 210,  rotation: 3,  duration: 1 }, 0)
        .to('.layer-callout',    { opacity: 1, x: 0, stagger: 0.06, duration: 0.5 }, 0.25)
        .to('.burger-glow-ring', { scale: 1.25, rotation: 45, duration: 1 }, 0)

        // Phase B: Hold exploded state briefly so user can read labels
        .to({}, { duration: 0.35 })

        // Phase C: Fade out callouts, reassemble burger, scale up & shift toward next section
        .to('.layer-callout',    { opacity: 0, duration: 0.3 }, 'reassemble')
        .to('.layer-top-bun',    { y: -115, rotation: 0, duration: 0.8 }, 'reassemble')
        .to('.layer-lettuce',    { y: -68,  rotation: 0, duration: 0.8 }, 'reassemble')
        .to('.layer-tomato',     { y: -24,  rotation: 0, duration: 0.8 }, 'reassemble')
        .to('.layer-cheese',     { y: 20,   rotation: 0, duration: 0.8 }, 'reassemble')
        .to('.layer-patty',      { y: 65,   rotation: 0, duration: 0.8 }, 'reassemble')
        .to('.layer-bottom-bun', { y: 112,  rotation: 0, duration: 0.8 }, 'reassemble')
        .to('#burger-stack',     { scale: 1.12, x: 25, duration: 0.8 }, 'reassemble');

      // 4. Parallax Background Particles (Sesame seeds & leaves)
      document.querySelectorAll('.particle').forEach(particle => {
        const speed = parseFloat(particle.dataset.speed) || 1;
        gsap.to(particle, {
          y: -140 * speed,
          rotation: 120 * speed,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    }

    // 5. Split-Text Style Section Heading Reveals
    document.querySelectorAll('.split-reveal').forEach(heading => {
      const words = heading.textContent.trim().split(/\s+/);
      heading.innerHTML = words
        .map(w => `<span class="split-word"><span class="split-word-inner">${w}</span></span>`)
        .join(' ');

      gsap.from(heading.querySelectorAll('.split-word-inner'), {
        yPercent: 110,
        opacity: 0,
        duration: 0.65,
        stagger: 0.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 86%',
          once: true
        }
      });
    });

    // 6. Animated Stats Counters
    document.querySelectorAll('.stat-number').forEach(counter => {
      const target = parseInt(counter.dataset.target, 10);
      const suffix = counter.dataset.suffix || '';
      const obj = { val: 0 };

      gsap.to(obj, {
        val: target,
        duration: 1.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: counter,
          start: 'top 88%',
          once: true
        },
        onUpdate: () => {
          counter.textContent = Math.floor(obj.val).toLocaleString() + suffix;
        }
      });
    });

    // 7. Horizontal Scrolling Burger Gallery
    const gallerySection = document.getElementById('horizontal-gallery');
    const galleryTrack = document.getElementById('gallery-track');
    if (gallerySection && galleryTrack) {
      const getScrollAmount = () => -(galleryTrack.scrollWidth - window.innerWidth + 48);

      gsap.to(galleryTrack, {
        x: getScrollAmount,
        ease: 'none',
        scrollTrigger: {
          trigger: gallerySection,
          start: 'top 15%',
          end: () => `+=${Math.abs(getScrollAmount())}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true
        }
      });
    }
  }
});
