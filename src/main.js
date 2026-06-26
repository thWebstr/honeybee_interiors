import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

class CinematicApp {
  constructor() {
    this.initLenis();
    this.initCustomCursor();
    this.initNavScroll();
    this.initScrollReveals();
    this.initMagneticElements();
    this.initHeroSlideshow();
    this.initHeroParallax();
    this.initGridParallax();
    this.initMobileMenu();
  }

  // ─── Smooth Scroll ───────────────────────────────────────────────────────────
  initLenis() {
    this.lenis = new Lenis({
      duration: 1.4,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    const raf = time => { this.lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    this.lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => this.lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // ─── Custom Cursor ────────────────────────────────────────────────────────────
  initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    // Disable custom cursor on touch devices or small screens
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const isMobile = window.innerWidth <= 1024;

    if (isTouch || isMobile) {
      cursor.style.display = 'none';
      return;
    }

    // Double check on touch start to be safe
    window.addEventListener('touchstart', () => {
      cursor.style.display = 'none';
    }, { once: true });

    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX; mouseY = e.clientY;
      gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.25, ease: 'power3.out' });
    });

    document.querySelectorAll('.interactive, a, button, input, textarea, select').forEach(el => {
      el.addEventListener('mouseenter', () =>
        gsap.to(cursor, { width: 40, height: 40, background: 'rgba(212,175,55,0.15)', border: '1px solid #d4af37', duration: 0.3 })
      );
      el.addEventListener('mouseleave', () =>
        gsap.to(cursor, { width: 12, height: 12, background: '#d4af37', border: 'none', duration: 0.3 })
      );
    });
  }

  // ─── Nav scroll behaviour ─────────────────────────────────────────────────────
  initNavScroll() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;

    this.lenis.on('scroll', (e) => {
      // Hide on scroll down, show on scroll up
      if (e.scroll > 150) {
        if (e.velocity > 0.5) {
          nav.classList.add('nav-hidden');
        } else if (e.velocity < -0.5) {
          nav.classList.remove('nav-hidden');
        }
      } else {
        nav.classList.remove('nav-hidden');
      }
    });
  }

  // ─── Mobile Menu ─────────────────────────────────────────────────────────────
  initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    const liItems = links.querySelectorAll('li');
    
    // GSAP Timeline for Menu
    const menuTL = gsap.timeline({ 
      paused: true,
      onReverseComplete: () => {
        links.classList.remove('mobile-active');
        this.lenis.start();
      }
    });

    menuTL
      .to(links, { 
        duration: 0.6, 
        autoAlpha: 1, 
        pointerEvents: 'auto',
        ease: 'power4.inOut' 
      })
      .from(liItems, {
        duration: 0.5,
        y: 40,
        opacity: 0,
        stagger: 0.1,
        ease: 'power3.out',
        immediateRender: false
      }, '-=0.3');

    let isOpen = false;

    toggle.addEventListener('click', () => {
      isOpen = !isOpen;
      toggle.classList.toggle('active');
      
      if (isOpen) {
        links.classList.add('mobile-active');
        this.lenis.stop();
        menuTL.play();
      } else {
        menuTL.reverse();
      }
    });

    // Close on link click
    links.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        isOpen = false;
        toggle.classList.remove('active');
        menuTL.reverse();
      });
    });
  }

  // ─── Scroll Reveals ───────────────────────────────────────────────────────────
  initScrollReveals() {
    const reveals = document.querySelectorAll('.cinematic-reveal:not(.hero-text .cinematic-reveal)');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    reveals.forEach(el => obs.observe(el));
  }

  // ─── Magnetic Elements ────────────────────────────────────────────────────────
  initMagneticElements() {
    const targets = document.querySelectorAll('.magnetic-btn, .nav-links a, .logo');
    targets.forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.4;
        const y = (e.clientY - r.top - r.height / 2) * 0.4;
        gsap.to(el, { x, y, duration: 0.6, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  // ─── Grid Parallax ────────────────────────────────────────────────────────────
  initGridParallax() {
    const items = document.querySelectorAll('.project-card, .press-item');
    items.forEach(item => {
      const img = item.querySelector('img');
      if (!img) return;

      gsap.fromTo(img, {
        y: -30
      }, {
        y: 30,
        ease: 'none',
        scrollTrigger: {
          trigger: item,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }

  // ─── Hero Parallax & Slideshow ──────────────────────────────────────────────
  initHeroSlideshow() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length <= 1) return;

    let currentSlide = 0;
    const animations = ['kb-1', 'kb-2', 'kb-3', 'kb-4'];
    
    // Initialise first slide
    slides[0].classList.add('active', animations[0]);

    setInterval(() => {
      const nextSlide = (currentSlide + 1) % slides.length;
      const animClass = animations[nextSlide % animations.length];

      // Remove classes from all slides after transition
      slides.forEach((slide, i) => {
        if (i !== currentSlide && i !== nextSlide) {
          slide.className = 'hero-slide';
        }
      });

      // Prepare next slide
      slides[nextSlide].className = `hero-slide active ${animClass}`;
      
      // Fade out current slide
      slides[currentSlide].classList.remove('active');
      
      currentSlide = nextSlide;
    }, 6000); 
  }

  initHeroParallax() {
    const slideshow = document.getElementById('hero-slideshow');
    if (!slideshow) return;

    gsap.to(slideshow, {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }
}

document.addEventListener('DOMContentLoaded', () => new CinematicApp());
