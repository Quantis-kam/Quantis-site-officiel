/**
 * ============================================================================
 * QUANTIS — Moteur de Mouvement Unifié (Smooth Scroll, Révélations, Parallaxe)
 * ----------------------------------------------------------------------------
 * - Défilement inertiel Lenis (molette / pavé tactile), tactile natif conservé
 * - UNE seule boucle requestAnimationFrame pour tout ce qui dépend du scroll
 * - Mesures de layout mises en cache (aucune lecture de layout par frame)
 * - Titres révélés mot par mot, cascades, parallaxe, bandeau défilant réactif
 * - Respect total de prefers-reduced-motion
 * ============================================================================
 */
(function (global) {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const mqReduce = global.matchMedia ? global.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const reduceMotion = Boolean(mqReduce && mqReduce.matches);
  const finePointer = Boolean(
    global.matchMedia && global.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  // Lissage indépendant de la fréquence d'affichage (60 / 120 / 144 Hz)
  const damp = (factor, dt) => 1 - Math.pow(1 - factor, dt * 60);

  // Position absolue dans le document, insensible aux transforms en cours
  function docTop(el) {
    let y = 0;
    let node = el;
    while (node) {
      y += node.offsetTop || 0;
      node = node.offsetParent;
    }
    return y;
  }

  // API publique (utilisée par app.js et la scène 3D)
  const Motion = {
    lenis: null,
    reduceMotion,
    y: global.scrollY || 0,
    velocity: 0,
    direction: 1,
    progress: 0,
    stageVisible: true,
    lock(locked) {
      if (this.lenis) locked ? this.lenis.stop() : this.lenis.start();
    },
    scrollTo(target, opts = {}) {
      const el = typeof target === "string" ? doc.querySelector(target) : target;
      if (this.lenis) {
        this.lenis.scrollTo(el || target, {
          offset: opts.offset || 0,
          duration: opts.duration || 1.35,
          easing: expoOut,
          immediate: Boolean(opts.immediate)
        });
      } else if (el && el.scrollIntoView) {
        el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    }
  };
  global.QuantisMotion = Motion;

  function init() {
    // ------------------------------------------------------------------------
    // 1. SMOOTH SCROLL INERTIEL
    // ------------------------------------------------------------------------
    // Sur écran tactile, le défilement natif (inertie du système) est le plus
    // fluide : Lenis n'est activé que pour la souris / le pavé tactile.
    if (!reduceMotion && finePointer && typeof global.Lenis === "function") {
      try {
        Motion.lenis = new global.Lenis({
          lerp: 0.09,
          smoothWheel: true,
          syncTouch: false,
          wheelMultiplier: 0.95,
          touchMultiplier: 1,
          autoRaf: false
        });
      } catch (err) {
        Motion.lenis = null;
      }
    }

    // Ancres internes : glissé fluide + mise à jour de l'URL
    doc.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      const id = link.getAttribute("href").slice(1);
      if (!id || id === "main-content") return;
      const target = doc.getElementById(id);
      if (!target) return;
      e.preventDefault();
      // Laisse le tiroir mobile se refermer (et relâcher le verrou) avant de glisser
      requestAnimationFrame(() => Motion.scrollTo(target));
      if (history.replaceState) history.replaceState(null, "", `#${id}`);
    });

    // ------------------------------------------------------------------------
    // 2. RÉFÉRENCES DOM
    // ------------------------------------------------------------------------
    const navbar = doc.getElementById("navbar");
    const progressBar = doc.getElementById("scrollProgressBar");
    const heroSection = doc.getElementById("hero");
    const heroCopy = doc.querySelector(".hero-copy-col");
    const heroDock = doc.querySelector(".hero-hud-dock");
    const heroStrip = doc.querySelector(".hero-pillars-strip");
    const timelineEl = doc.getElementById("horizonTimeline");
    const timelineFill = doc.getElementById("timelineProgressFill");
    const storyRail = doc.getElementById("scrollStoryRail");
    const marqueeTracks = Array.from(doc.querySelectorAll("[data-marquee]"));

    const navLinks = Array.from(doc.querySelectorAll(".nav-link[href^='#']"));
    const spy = navLinks
      .map((link) => ({ link, el: doc.getElementById(link.getAttribute("href").slice(1)), top: 0 }))
      .filter((it) => it.el);

    const story = storyRail
      ? Array.from(storyRail.querySelectorAll(".scroll-story-dot"))
          .map((dot) => {
            const sec = doc.getElementById(dot.getAttribute("data-target") || "");
            return sec ? { dot, sec, top: 0, light: !sec.classList.contains("band-royal") } : null;
          })
          .filter(Boolean)
      : [];
    story.forEach((it) => {
      it.dot.addEventListener("click", () => Motion.scrollTo(it.sec));
    });

    const parallaxImgs = Array.from(
      doc.querySelectorAll(".manifesto-photo-frame, .product-thumb, .domain-media-stage")
    )
      .map((frame) => ({ el: frame, target: frame.querySelector("img"), top: 0, h: 0, range: 26 }))
      .filter((it) => it.target);

    const depthBoxes = Array.from(doc.querySelectorAll("[data-parallax-depth]")).map((el) => ({
      el,
      target: el,
      top: 0,
      h: 0,
      range: parseFloat(el.getAttribute("data-parallax-depth")) || 18
    }));

    // ------------------------------------------------------------------------
    // 3. MESURES MISES EN CACHE (resize, chargement, changement de hauteur)
    // ------------------------------------------------------------------------
    let vh = global.innerHeight || 800;
    let maxScroll = 1;
    let heroH = vh;
    let tlTop = 0;
    let tlH = 1;
    let layoutDirty = true;

    function measure() {
      vh = global.innerHeight || 800;
      maxScroll = Math.max(1, root.scrollHeight - vh);
      heroH = heroSection ? heroSection.offsetHeight : vh;
      spy.forEach((it) => (it.top = docTop(it.el)));
      story.forEach((it) => (it.top = docTop(it.sec)));
      parallaxImgs.forEach((it) => {
        it.top = docTop(it.el);
        it.h = it.el.offsetHeight;
      });
      depthBoxes.forEach((it) => {
        it.top = docTop(it.el);
        it.h = it.el.offsetHeight;
      });
      if (timelineEl) {
        tlTop = docTop(timelineEl);
        tlH = Math.max(1, timelineEl.offsetHeight);
      }
      marqueeTracks.forEach((m) => (m.__half = m.scrollWidth / 2));
      layoutDirty = true;
    }

    let measureQueued = false;
    function queueMeasure() {
      if (measureQueued) return;
      measureQueued = true;
      requestAnimationFrame(() => {
        measureQueued = false;
        measure();
        if (Motion.lenis) Motion.lenis.resize();
      });
    }
    // Ignore les « resize » de hauteur seule dus à la barre d'adresse mobile
    // (relancer toutes les mesures en plein scroll provoque des blocages)
    let lastW = global.innerWidth;
    let lastH = global.innerHeight;
    global.addEventListener(
      "resize",
      () => {
        const w = global.innerWidth;
        const h = global.innerHeight;
        if (w === lastW && Math.abs(h - lastH) < 160) return;
        lastW = w;
        lastH = h;
        queueMeasure();
      },
      { passive: true }
    );
    global.addEventListener("load", queueMeasure);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(queueMeasure);
    if ("ResizeObserver" in global) {
      new ResizeObserver(queueMeasure).observe(doc.body);
    }
    measure();

    // Visibilité de la scène WebGL : uniquement derrière les bandes transparentes
    if ("IntersectionObserver" in global) {
      const transparent = doc.querySelectorAll(".band-hero, .band-royal, .tech-marquee");
      const visibleSet = new Set();
      const stageObs = new IntersectionObserver((entries) => {
        entries.forEach((en) => (en.isIntersecting ? visibleSet.add(en.target) : visibleSet.delete(en.target)));
        Motion.stageVisible = visibleSet.size > 0;
      });
      transparent.forEach((el) => stageObs.observe(el));
    }

    // ------------------------------------------------------------------------
    // 4. TITRES RÉVÉLÉS MOT PAR MOT
    // ------------------------------------------------------------------------
    function splitWords(el) {
      if (!el || el.dataset.split === "done") return;
      let idx = 0;
      const walk = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === 3) {
            const parts = child.textContent.split(/(\s+)/);
            const frag = doc.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(doc.createTextNode(" "));
                return;
              }
              const outer = doc.createElement("span");
              outer.className = "split-word";
              const inner = doc.createElement("span");
              inner.className = "split-word-inner";
              inner.style.setProperty("--w", String(idx++));
              inner.textContent = part;
              outer.appendChild(inner);
              frag.appendChild(outer);
            });
            child.replaceWith(frag);
          } else if (child.nodeType === 1 && child.tagName !== "BR") {
            walk(child);
          }
        });
      };
      if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      walk(el);
      Array.from(el.querySelectorAll(".split-word")).forEach((w) => w.setAttribute("aria-hidden", "true"));
      el.dataset.split = "done";
      el.classList.add("is-split");
    }

    if (!reduceMotion) {
      doc.querySelectorAll(".section-header .section-title, .hero-title").forEach(splitWords);
    }

    // Entrée du hero après le preloader
    const heroTitle = doc.querySelector(".hero-title");
    const playHeroIntro = () => {
      if (root.classList.contains("intro-played")) return;
      root.classList.add("intro-played");
      if (heroTitle) heroTitle.classList.add("revealed");
      setTimeout(() => root.classList.add("intro-done"), 2600);
    };
    const preloader = doc.getElementById("preloader");
    if (reduceMotion || !preloader) {
      playHeroIntro();
    } else {
      const check = () => {
        if (preloader.classList.contains("fade-out")) {
          setTimeout(playHeroIntro, 120);
          return true;
        }
        return false;
      };
      if (!check()) {
        const mo = new MutationObserver(() => {
          if (check()) mo.disconnect();
        });
        mo.observe(preloader, { attributes: true, attributeFilter: ["class"] });
        setTimeout(playHeroIntro, 1600); // filet de sécurité
      }
    }

    // ------------------------------------------------------------------------
    // 5. RÉVÉLATIONS AU SCROLL (cascade automatique)
    // ------------------------------------------------------------------------
    const staggerGroups = [
      ".loop-grid-4 > [data-reveal]",
      ".products-grid-2 > [data-reveal]",
      ".principles-bento > [data-reveal]",
      ".founders-trio-grid > [data-reveal]",
      ".horizon-timeline > [data-reveal]"
    ];
    staggerGroups.forEach((sel) => {
      doc.querySelectorAll(sel).forEach((el, i) => {
        if (!el.style.getPropertyValue("--reveal-delay")) {
          el.style.setProperty("--reveal-delay", `${Math.min(i * 90, 450)}ms`);
        }
      });
    });

    const revealEls = doc.querySelectorAll("[data-reveal]");
    const markRevealed = (el) => {
      el.classList.add("revealed");
      // Libère les couches GPU une fois l'animation terminée
      setTimeout(() => el.classList.add("reveal-done"), 1600);
    };
    if ("IntersectionObserver" in global && !reduceMotion) {
      // Un élément entièrement masqué par clip-path (effet « rideau ») n'est jamais
      // considéré comme visible par IntersectionObserver : on observe alors son parent.
      const watchMap = new Map(); // élément observé -> éléments à révéler
      revealEls.forEach((el) => {
        const watched =
          el.getAttribute("data-reveal") === "curtain" && el.parentElement ? el.parentElement : el;
        if (!watchMap.has(watched)) watchMap.set(watched, []);
        watchMap.get(watched).push(el);
      });
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              (watchMap.get(en.target) || []).forEach(markRevealed);
              revObs.unobserve(en.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -7% 0px" }
      );
      watchMap.forEach((_, watched) => revObs.observe(watched));
    } else {
      revealEls.forEach(markRevealed);
    }

    // Compteurs animés
    const countEls = doc.querySelectorAll("[data-countup]");
    if (countEls.length && "IntersectionObserver" in global && !reduceMotion) {
      const run = (el) => {
        const target = parseFloat(el.getAttribute("data-countup"));
        if (Number.isNaN(target)) return;
        const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
        const prefix = el.getAttribute("data-prefix") || "";
        const suffix = el.getAttribute("data-suffix") || "";
        const sep = el.getAttribute("data-sep") || ",";
        const t0 = performance.now();
        const dur = 1400;
        const step = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const v = target * expoOut(p);
          el.textContent = `${prefix}${decimals > 0 ? v.toFixed(decimals).replace(".", sep) : Math.round(v)}${suffix}`;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      const cObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              run(en.target);
              cObs.unobserve(en.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      countEls.forEach((el) => cObs.observe(el));
    }

    // ------------------------------------------------------------------------
    // 6. MICRO-INTERACTIONS (spotlight, boutons magnétiques)
    // ------------------------------------------------------------------------
    doc.querySelectorAll("[data-spotlight]").forEach((card) => {
      card.addEventListener(
        "pointermove",
        (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        },
        { passive: true }
      );
    });

    const magnets = [];
    if (finePointer && !reduceMotion) {
      doc.querySelectorAll(".btn-ivory-gold, .btn-primary-royal, .btn-royal-outline").forEach((btn) => {
        const m = { btn, x: 0, y: 0, tx: 0, ty: 0, active: false };
        btn.addEventListener("pointermove", (e) => {
          const r = btn.getBoundingClientRect();
          m.tx = clamp((e.clientX - (r.left + r.width / 2)) * 0.22, -10, 10);
          m.ty = clamp((e.clientY - (r.top + r.height / 2)) * 0.32, -7, 7);
          m.active = true;
        });
        btn.addEventListener("pointerleave", () => {
          m.tx = 0;
          m.ty = 0;
        });
        magnets.push(m);
      });
    }

    // ------------------------------------------------------------------------
    // 7. BOUCLE UNIQUE
    // ------------------------------------------------------------------------
    let lastY = -1;
    let lastT = performance.now();
    let navScrolled = null;
    let navHidden = false;
    let dirAnchor = Motion.y;
    let activeSpy = null;
    let activeStory = null;
    let marqueeX = 0;
    let marqueeBoost = 0;

    function applyScroll(y) {
      const vhNow = vh;
      Motion.progress = clamp(y / maxScroll, 0, 1);

      // Barre de navigation : compacte, masquée en descente, visible en remontée
      const scrolled = y > 32;
      if (scrolled !== navScrolled && navbar) {
        navScrolled = scrolled;
        navbar.classList.toggle("scrolled", scrolled);
      }
      if (navbar) {
        const drawerOpen = root.classList.contains("drawer-open");
        // dirAnchor = point le plus haut (barre visible) ou le plus bas (barre masquée)
        if (!navHidden && y < dirAnchor) dirAnchor = y;
        if (navHidden && y > dirAnchor) dirAnchor = y;
        let hide = navHidden;
        if (y < vhNow * 0.6 || drawerOpen) hide = false;
        else if (!navHidden && y - dirAnchor > 90) hide = true;
        else if (navHidden && dirAnchor - y > 40) hide = false;
        if (hide !== navHidden) {
          navHidden = hide;
          dirAnchor = y;
          navbar.classList.toggle("nav-hidden", hide);
        }
      }

      if (progressBar) progressBar.style.transform = `scaleX(${Motion.progress.toFixed(4)})`;

      // Scrollspy
      const trigger = y + vhNow * 0.35;
      let spyHit = null;
      for (let i = 0; i < spy.length; i++) if (spy[i].top <= trigger) spyHit = spy[i];
      if (spyHit !== activeSpy) {
        activeSpy = spyHit;
        spy.forEach((it) => it.link.classList.toggle("active", it === spyHit));
      }

      // Rail storyline
      if (story.length) {
        const mid = y + vhNow * 0.42;
        let hit = story[0];
        for (let i = 0; i < story.length; i++) if (story[i].top <= mid) hit = story[i];
        if (hit !== activeStory) {
          activeStory = hit;
          story.forEach((it) => {
            const on = it === hit;
            it.dot.classList.toggle("active", on);
            it.dot.setAttribute("aria-current", on ? "true" : "false");
          });
          storyRail.classList.toggle("is-light-band", hit.light);
        }
      }

      // Timeline Horizon
      if (timelineFill) {
        const pct = clamp((vhNow * 0.65 - (tlTop - y)) / tlH, 0, 1);
        timelineFill.style.transform = `scaleY(${pct.toFixed(4)})`;
      }

      if (reduceMotion) return;

      // Sortie cinématique du hero
      if (y < heroH * 1.2) {
        const r = clamp(y / (heroH * 0.85), 0, 1);
        const e = r * r * (3 - 2 * r);
        if (heroCopy) {
          heroCopy.style.transform = `translate3d(0, ${(-e * 70).toFixed(1)}px, 0) scale(${(1 - e * 0.04).toFixed(4)})`;
          heroCopy.style.opacity = (1 - e * 0.85).toFixed(3);
        }
        if (heroDock) heroDock.style.transform = `translate3d(0, ${(-e * 30).toFixed(1)}px, 0)`;
        if (heroStrip) {
          heroStrip.style.transform = `translate3d(0, ${(e * 24).toFixed(1)}px, 0)`;
          heroStrip.style.opacity = (1 - e * 0.9).toFixed(3);
        }
      }

      // Parallaxe images & blocs de profondeur (propriété `translate` dédiée,
      // indépendante des transforms de survol et de révélation)
      const lists = [parallaxImgs, depthBoxes];
      for (let l = 0; l < 2; l++) {
        const list = lists[l];
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          const top = it.top - y;
          if (top > vhNow + 150 || top + it.h < -150) continue;
          const off = (top + it.h * 0.5 - vhNow * 0.5) / vhNow;
          const shift = clamp(off * -it.range * 1.3, -it.range, it.range);
          it.target.style.translate = `0 ${shift.toFixed(2)}px`;
        }
      }
    }

    function frame(now) {
      const dt = Math.min(0.1, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      if (Motion.lenis) Motion.lenis.raf(now);

      const y = global.scrollY || root.scrollTop || 0;
      const rawVel = (y - (lastY < 0 ? y : lastY)) / dt; // px/s
      Motion.velocity += (rawVel - Motion.velocity) * damp(0.2, dt);
      if (y !== lastY) Motion.direction = y > lastY ? 1 : -1;
      Motion.y = y;

      if (y !== lastY || layoutDirty) {
        layoutDirty = false;
        applyScroll(y);
      }
      lastY = y;

      // Bandeau défilant : vitesse de base + élan du scroll, sens suivant le scroll
      if (marqueeTracks.length && !reduceMotion && Motion.stageVisible) {
        const boostTarget = clamp(Math.abs(Motion.velocity) / 900, 0, 4);
        marqueeBoost += (boostTarget - marqueeBoost) * damp(0.08, dt);
        marqueeX -= (38 + marqueeBoost * 140) * dt * Motion.direction;
        for (let i = 0; i < marqueeTracks.length; i++) {
          const m = marqueeTracks[i];
          const half = m.__half || 1;
          const dirSign = m.getAttribute("data-marquee") === "reverse" ? -1 : 1;
          let x = (marqueeX * dirSign) % half;
          if (x > 0) x -= half;
          m.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
        }
      }

      // Boutons magnétiques
      for (let i = 0; i < magnets.length; i++) {
        const m = magnets[i];
        if (!m.active) continue;
        const k = damp(0.18, dt);
        m.x += (m.tx - m.x) * k;
        m.y += (m.ty - m.y) * k;
        if (Math.abs(m.x) < 0.02 && Math.abs(m.y) < 0.02 && m.tx === 0 && m.ty === 0) {
          m.x = m.y = 0;
          m.active = false;
          m.btn.style.translate = "";
          continue;
        }
        m.btn.style.translate = `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`;
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // Arrivée directe sur une ancre (#contact…) : position immédiate
    if (global.location.hash && global.location.hash.length > 1) {
      const target = doc.getElementById(decodeURIComponent(global.location.hash.slice(1)));
      if (target && Motion.lenis) {
        global.addEventListener("load", () => Motion.scrollTo(target, { immediate: true }), { once: true });
      }
    }
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
