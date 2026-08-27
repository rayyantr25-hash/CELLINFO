/* ==========================================================================
   CELLINFO.com — Interaction Layer
   GSAP + ScrollTrigger + Lenis
   ========================================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

/* ---------------- Loader ---------------- */
window.addEventListener("load", () => {
  const loader = document.querySelector(".loader");
  if (loader){
    setTimeout(() => loader.classList.add("loader-hidden"), 400);
  }
});

/* ---------------- Lenis smooth scroll ---------------- */
let lenis;
if (!reduceMotion && window.Lenis){
  lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  function raf(time){
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  document.documentElement.classList.add("has-lenis");

  if (window.gsap && window.ScrollTrigger){
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
}

/* ---------------- GSAP setup ---------------- */
if (window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
}

/* ---------------- Mobile menu ---------------- */
const hamburger = document.querySelector(".hamburger");
const navLinks = document.getElementById("navLinks");
const pageContent = document.getElementById("pageContent") || document.body;

function toggleMenu(){
  navLinks.classList.toggle("show");
  hamburger.classList.toggle("is-open");
  pageContent.classList.toggle("blur");
}
if (hamburger){ hamburger.addEventListener("click", toggleMenu); }

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("show");
    if (hamburger) hamburger.classList.remove("is-open");
    pageContent.classList.remove("blur");
  });
});

/* ---------------- Navbar scroll state ---------------- */
const navbar = document.querySelector(".navbar");
function updateNavbar(){
  if (!navbar) return;
  const y = window.scrollY || document.documentElement.scrollTop;
  navbar.classList.toggle("is-scrolled", y > 40);
}
window.addEventListener("scroll", updateNavbar, { passive: true });
updateNavbar();

/* ---------------- Scroll progress bar ---------------- */
const progressBar = document.querySelector(".scroll-progress");
function updateProgress(){
  if (!progressBar) return;
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const height = doc.scrollHeight - doc.clientHeight;
  const pct = height > 0 ? (scrollTop / height) * 100 : 0;
  progressBar.style.width = pct + "%";
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

/* ---------------- Reveal on scroll ---------------- */
const revealElements = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
};
window.addEventListener("DOMContentLoaded", revealElements);

/* ---------------- Custom cursor (desktop only) ---------------- */
if (!isTouch && !reduceMotion){
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  document.body.appendChild(dot);
  let cx = -100, cy = -100, dx = -100, dy = -100;
  window.addEventListener("mousemove", (e) => { cx = e.clientX; cy = e.clientY; });
  function loop(){
    dx += (cx - dx) * 0.22;
    dy += (cy - dy) * 0.22;
    dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  }
  loop();
  document.querySelectorAll("a, button, .device-card, .brand-panel").forEach(el => {
    el.addEventListener("mouseenter", () => dot.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => dot.classList.remove("cursor-hover"));
  });
}

/* ---------------- Magnetic buttons ---------------- */
if (!isTouch && !reduceMotion && window.gsap){
  document.querySelectorAll(".btn, .nav-cta").forEach(btn => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const relX = e.clientX - r.left - r.width / 2;
      const relY = e.clientY - r.top - r.height / 2;
      gsap.to(btn, { x: relX * 0.28, y: relY * 0.5, duration: 0.4, ease: "power3.out" });
    });
    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    });
  });
}

/* ---------------- Device card tilt ---------------- */
if (!isTouch && !reduceMotion){
  document.querySelectorAll(".device-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
    });
  });
}

/* ---------------- Hero: text stagger + phone parallax ---------------- */
if (window.gsap){
  document.querySelectorAll(".hero-title .line span, .page-hero h1").forEach(() => {});

  const titleLines = document.querySelectorAll(".hero-title .line");
  if (titleLines.length){
    gsap.set(titleLines, { yPercent: 100 });
    gsap.to(titleLines, {
      yPercent: 0,
      duration: 1,
      ease: "power4.out",
      stagger: 0.1,
      delay: 0.3
    });
  }

  gsap.from(".hero-sub, .hero-copy .eyebrow, .hero-copy .btn-row, .hero-stats", {
    opacity: 0,
    y: 24,
    duration: 0.9,
    ease: "power3.out",
    stagger: 0.12,
    delay: 0.6
  });

  const heroPhones = gsap.utils.toArray(".hero-phone");
  if (heroPhones.length){
    gsap.from(heroPhones, {
      opacity: 0,
      y: 60,
      duration: 1.1,
      ease: "power3.out",
      stagger: 0.12,
      delay: 0.4
    });

    if (!reduceMotion){
      heroPhones.forEach((phone, i) => {
        gsap.to(phone, {
          y: "+=14",
          duration: 2.6 + i * 0.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1
        });
      });

      if (!isTouch){
        const stage = document.querySelector(".hero-stage");
        if (stage){
          stage.addEventListener("mousemove", (e) => {
            const r = stage.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            heroPhones.forEach((phone, i) => {
              const depth = (i + 1) * 10;
              gsap.to(phone, { xPercent: px * depth, yPercent: py * depth * 0.6, duration: 0.6, ease: "power2.out", overwrite: "auto" });
            });
          });
          stage.addEventListener("mouseleave", () => {
            heroPhones.forEach(phone => gsap.to(phone, { xPercent: 0, yPercent: 0, duration: 0.8, ease: "power3.out" }));
          });
        }
      }
    }
  }

  /* ---------------- Scroll reveals for grouped content ---------------- */
  if (window.ScrollTrigger && !reduceMotion){
    gsap.utils.toArray(".gsap-fade-up").forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 50,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });

    gsap.utils.toArray(".gsap-stagger").forEach((group) => {
      const items = group.children;
      gsap.from(items, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: group, start: "top 85%" }
      });
    });

    gsap.utils.toArray(".page-hero-stage img").forEach((img) => {
      gsap.to(img, {
        y: -30,
        ease: "none",
        scrollTrigger: { trigger: img, start: "top 90%", end: "bottom top", scrub: 0.6 }
      });
    });
  }
}
