const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const galleryModels = [
  {
    label: "Model 01",
    title: "Heart",
    src: "assets/models/crystal heart.glb",
    cameraOrbit: "22deg 78deg auto",
    fieldOfView: "26deg",
    exposure: "1.08",
  },
  {
    label: "Model 02",
    title: "Plant Cell",
    src: "assets/models/Plant Cell 2nd Variant.glb",
    cameraOrbit: "18deg 74deg auto",
    fieldOfView: "24deg",
    exposure: "1.02",
  },
  {
    label: "Model 03",
    title: "Teeth",
    src: "assets/models/Tetth.glb",
    cameraOrbit: "28deg 78deg auto",
    fieldOfView: "24deg",
    exposure: "1.06",
  },
];

function setupThemeToggle() {
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeToggleLabel = document.querySelector("[data-theme-toggle-label]");
  const page = document.body;

  if (!themeToggle || !themeToggleLabel || !page) {
    return;
  }

  const storageKey = "portfolio-theme";

  const readStoredTheme = () => {
    try {
      const storedTheme = window.localStorage.getItem(storageKey);
      return storedTheme === "day" || storedTheme === "night" ? storedTheme : null;
    } catch {
      return null;
    }
  };

  const writeStoredTheme = (theme) => {
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Ignore storage errors and keep the toggle functional for the current visit.
    }
  };

  const applyTheme = (theme) => {
    const nextTheme = theme === "night" ? "night" : "day";
    const isNight = nextTheme === "night";

    page.dataset.theme = nextTheme;
    themeToggle.setAttribute("aria-pressed", String(isNight));
    themeToggle.setAttribute("aria-label", isNight ? "Activate day mode" : "Activate night mode");
    themeToggle.title = isNight ? "Switch to day mode" : "Switch to night mode";
    themeToggleLabel.textContent = isNight ? "Day Mode" : "Night Mode";
  };

  let switchBurstTimeout = 0;

  applyTheme(readStoredTheme() || "day");

  themeToggle.addEventListener("click", () => {
    const nextTheme = page.dataset.theme === "night" ? "day" : "night";
    themeToggle.classList.remove("is-switching");
    void themeToggle.offsetWidth;
    themeToggle.classList.add("is-switching");
    window.clearTimeout(switchBurstTimeout);
    switchBurstTimeout = window.setTimeout(() => {
      themeToggle.classList.remove("is-switching");
    }, 760);
    applyTheme(nextTheme);
    writeStoredTheme(nextTheme);
  });
}

function setupHeader() {
  const header = document.querySelector("[data-header]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav]");

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  const closeMenu = () => {
    document.body.classList.remove("menu-open");
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  menuToggle?.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("pointerdown", (event) => {
    if (!document.body.classList.contains("menu-open")) {
      return;
    }

    const target = event.target;
    if (
      target instanceof Node &&
      (menuToggle?.contains(target) || nav?.contains(target))
    ) {
      return;
    }

    closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 940) {
      closeMenu();
    }
  });
}

function setupRoleRotator() {
  const roles = Array.from(document.querySelectorAll("[data-role]"));
  if (roles.length < 2 || prefersReducedMotion) {
    roles[0]?.classList.add("is-active");
    return;
  }

  let index = 0;
  window.setInterval(() => {
    roles[index].classList.remove("is-active");
    index = (index + 1) % roles.length;
    roles[index].classList.add("is-active");
  }, 2800);
}

function setupReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "0px 0px -10%",
      threshold: 0.12,
    }
  );

  revealItems.forEach((item) => observer.observe(item));
}

function animateNumber(element, target) {
  const suffix = element.dataset.metricSuffix ?? (element.textContent.includes("%") ? "%" : "");
  element.dataset.metricSuffix = suffix;
  const token = String((Number(element.dataset.animationToken || "0") + 1));
  element.dataset.animationToken = token;
  const duration = 1100;
  const start = performance.now();

  const tick = (now) => {
    if (element.dataset.animationToken !== token) {
      return;
    }

    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    element.textContent = `${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
}

function setupMetrics() {
  const skillsSection = document.getElementById("skills");
  const skillCards = document.querySelectorAll(".skill-card");
  if (!skillsSection || !skillCards.length) {
    return;
  }

  const resetCard = (card) => {
    card.querySelectorAll(".metric-value[data-target]").forEach((metric) => {
      const suffix = metric.dataset.metricSuffix ?? (metric.textContent.includes("%") ? "%" : "");
      metric.dataset.metricSuffix = suffix;
      metric.dataset.animationToken = String((Number(metric.dataset.animationToken || "0") + 1));
      metric.textContent = `0${suffix}`;
    });

    card.querySelectorAll("[data-progress]").forEach((bar) => {
      bar.style.width = "0%";
    });
  };

  const runCard = (card) => {
    card.querySelectorAll(".metric-value[data-target]").forEach((metric) => {
      animateNumber(metric, Number(metric.dataset.target));
    });

    card.querySelectorAll("[data-progress]").forEach((bar) => {
      bar.style.width = `${bar.dataset.progress}%`;
    });
  };

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    skillCards.forEach(runCard);
    return;
  }

  skillCards.forEach(resetCard);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.intersectionRatio >= 0.24 && skillsSection.dataset.metricsActive !== "true") {
          skillsSection.dataset.metricsActive = "true";
          skillCards.forEach(runCard);
        }

        if (entry.intersectionRatio <= 0.06 && skillsSection.dataset.metricsActive === "true") {
          skillsSection.dataset.metricsActive = "false";
          skillCards.forEach(resetCard);
        }
      });
    },
    { threshold: [0.06, 0.24] }
  );

  observer.observe(skillsSection);
}

function setupActiveNav() {
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const links = Array.from(document.querySelectorAll("[data-section-link]"));

  if (!sections.length || !links.length || !("IntersectionObserver" in window)) {
    return;
  }

  const linkMap = new Map(links.map((link) => [link.getAttribute("href"), link]));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        links.forEach((link) => link.classList.remove("is-active"));
        linkMap.get(`#${entry.target.id}`)?.classList.add("is-active");
      });
    },
    {
      threshold: 0.45,
      rootMargin: "-20% 0px -40%",
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function setupGalleryModels() {
  const panels = Array.from(document.querySelectorAll("[data-gallery-panel]"));
  const triggers = Array.from(document.querySelectorAll("[data-gallery-trigger]"));
  const title = document.querySelector("[data-gallery-title]");

  if (!panels.length || !triggers.length || !title) {
    return;
  }

  const activateModel = (index) => {
    const activeModel = galleryModels[index];

    panels.forEach((panel, panelIndex) => {
      const isActive = panelIndex === index;
      panel.classList.toggle("is-active", isActive);
      panel.setAttribute("aria-hidden", String(!isActive));
    });

    triggers.forEach((trigger, triggerIndex) => {
      const isActive = triggerIndex === index;
      trigger.classList.toggle("is-active", isActive);
      trigger.setAttribute("aria-pressed", String(isActive));
    });

    title.textContent = activeModel?.title || activeModel?.label || `Model ${index + 1}`;
  };

  panels.forEach((panel, index) => {
    const viewer = panel.querySelector("[data-gallery-viewer]");
    const empty = panel.querySelector("[data-gallery-empty]");
    const trigger = triggers[index];
    const optionLabel = trigger?.querySelector("[data-gallery-option-label]");
    const optionName = trigger?.querySelector("[data-gallery-option-name]");
    const model = galleryModels[index];
    const fallbackLabel = `Model ${String(index + 1).padStart(2, "0")}`;

    if (!viewer || !empty || !trigger || !optionLabel || !optionName) {
      return;
    }

    const setEmptyState = (messageLines) => {
      empty.classList.remove("is-hidden");
      empty.innerHTML = messageLines.map((line) => `<p>${line}</p>`).join("");
      viewer.removeAttribute("src");
    };

    if (!model) {
      optionLabel.textContent = fallbackLabel;
      optionName.textContent = "Unavailable";
      trigger.disabled = true;
      setEmptyState([
        `Gallery slot ${index + 1} is empty.`,
        "Add a .glb file to assets/models/ and update galleryModels in script.js.",
      ]);
      return;
    }

    optionLabel.textContent = model.label || fallbackLabel;
    optionName.textContent = model.title || model.label || fallbackLabel;

    if (!model.src) {
      trigger.disabled = true;
      setEmptyState([
        `${model.title || model.label || `Model ${index + 1}`} is ready for a .glb file.`,
        "Add the file in assets/models/ and update galleryModels in script.js.",
      ]);
      return;
    }

    trigger.disabled = false;
    viewer.setAttribute("src", model.src);
    viewer.setAttribute("camera-orbit", model.cameraOrbit || "40deg 72deg auto");
    viewer.setAttribute("field-of-view", model.fieldOfView || "28deg");
    viewer.setAttribute("exposure", model.exposure || "1.05");
    empty.classList.add("is-hidden");

    viewer.addEventListener("error", () => {
      trigger.disabled = true;
      setEmptyState([
        `Could not load ${model.src}.`,
        "Make sure the .glb file exists in assets/models/ and the filename matches exactly.",
      ]);
    });

    viewer.addEventListener("load", () => {
      empty.classList.add("is-hidden");
    });

    trigger.addEventListener("click", () => {
      if (!trigger.disabled) {
        activateModel(index);
      }
    });
  });

  const firstAvailableIndex = triggers.findIndex((trigger) => !trigger.disabled);
  activateModel(firstAvailableIndex === -1 ? 0 : firstAvailableIndex);
}

function setupTilt() {
  if (prefersReducedMotion) {
    return;
  }

  document.querySelectorAll("[data-tilt-card]").forEach((card) => {
    const reset = () => {
      card.style.transform = "";
    };

    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 10;
      const rotateX = (0.5 - py) * 10;
      card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointercancel", reset);
  });
}

function setupContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const topic = (data.get("topic") || "Project Inquiry").toString().trim();
    const message = (data.get("message") || "").toString().trim();

    const subject = encodeURIComponent(`${topic}${name ? ` - ${name}` : ""}`);
    const body = encodeURIComponent(
      [
        name ? `Name: ${name}` : "",
        email ? `Email: ${email}` : "",
        topic ? `Topic: ${topic}` : "",
        "",
        message || "Hello Samuel, I would like to connect.",
      ]
        .filter(Boolean)
        .join("\n")
    );

    window.location.href = `mailto:samuel.gemechu12@gmail.com?subject=${subject}&body=${body}`;
  });
}

function setupCanvas() {
  const canvas = document.getElementById("archive-canvas");
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let dust = [];
  let glows = [];
  let streaks = [];
  let ripples = [];
  let trail = [];
  let rafId = 0;
  let lastFrame = performance.now();

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.4,
    active: false,
    radius: 190,
    lastRippleAt: 0,
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const wrapPoint = (item, padding = 30) => {
    if (item.x > width + padding) item.x = -padding;
    if (item.x < -padding) item.x = width + padding;
    if (item.y > height + padding) item.y = -padding;
    if (item.y < -padding) item.y = height + padding;
  };

  class NodeParticle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = Math.random() * 0.36 - 0.18;
      this.vy = Math.random() * 0.36 - 0.18;
      this.size = Math.random() * 1.9 + 0.8;
      this.baseAlpha = Math.random() * 0.24 + 0.28;
      this.phase = Math.random() * Math.PI * 2;
      this.orbitAmount = Math.random() * 0.28 + 0.06;
    }

    update(time, delta) {
      this.x += this.vx * delta + Math.cos(time * 0.00035 + this.phase) * this.orbitAmount;
      this.y += this.vy * delta + Math.sin(time * 0.00032 + this.phase) * this.orbitAmount;

      wrapPoint(this, 24);

      if (pointer.active) {
        const dx = this.x - pointer.x;
        const dy = this.y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < pointer.radius && distance > 0.001) {
          const force = (pointer.radius - distance) / pointer.radius;
          const angle = Math.atan2(dy, dx);
          this.x += Math.cos(angle) * force * 2.2 * delta;
          this.y += Math.sin(angle) * force * 2.2 * delta;
        }
      }
    }

    draw(time) {
      const pulse = (Math.sin(time * 0.0016 + this.phase) + 1) * 0.5;
      const size = this.size + pulse * 0.55;
      const alpha = this.baseAlpha + pulse * 0.18;

      ctx.beginPath();
      ctx.fillStyle = `rgba(212, 175, 55, ${alpha})`;
      ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  class DustParticle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = Math.random() * 0.18 - 0.09;
      this.vy = Math.random() * 0.18 - 0.09;
      this.size = Math.random() * 1.1 + 0.35;
      this.alpha = Math.random() * 0.18 + 0.06;
      this.phase = Math.random() * Math.PI * 2;
    }

    update(time, delta) {
      this.x += this.vx * delta + Math.cos(time * 0.00018 + this.phase) * 0.06;
      this.y += this.vy * delta + Math.sin(time * 0.0002 + this.phase) * 0.06;
      wrapPoint(this, 16);
    }

    draw(time) {
      const flicker = (Math.sin(time * 0.001 + this.phase) + 1) * 0.5;
      ctx.beginPath();
      ctx.fillStyle = `rgba(212, 175, 55, ${this.alpha + flicker * 0.06})`;
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  class GlowOrb {
    constructor(index) {
      this.index = index;
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.radius = Math.random() * 140 + 130;
      this.vx = Math.random() * 0.12 - 0.06;
      this.vy = Math.random() * 0.12 - 0.06;
      this.phase = Math.random() * Math.PI * 2;
      this.tint = this.index % 3 === 0
        ? { r: 212, g: 175, b: 55 }
        : this.index % 3 === 1
          ? { r: 115, g: 92, b: 0 }
          : { r: 151, g: 176, b: 255 };
    }

    update(time, delta) {
      this.x += this.vx * delta + Math.cos(time * 0.00012 + this.phase) * 0.18;
      this.y += this.vy * delta + Math.sin(time * 0.00014 + this.phase) * 0.18;

      if (pointer.active) {
        const dx = pointer.x - this.x;
        const dy = pointer.y - this.y;
        this.x += dx * 0.00006 * delta;
        this.y += dy * 0.00006 * delta;
      }

      wrapPoint(this, this.radius);
    }

    draw(time) {
      const breath = 1 + Math.sin(time * 0.0004 + this.phase) * 0.08;
      const gradient = ctx.createRadialGradient(
        this.x,
        this.y,
        0,
        this.x,
        this.y,
        this.radius * breath
      );

      gradient.addColorStop(0, `rgba(${this.tint.r}, ${this.tint.g}, ${this.tint.b}, 0.12)`);
      gradient.addColorStop(0.55, `rgba(${this.tint.r}, ${this.tint.g}, ${this.tint.b}, 0.05)`);
      gradient.addColorStop(1, `rgba(${this.tint.r}, ${this.tint.g}, ${this.tint.b}, 0)`);

      ctx.beginPath();
      ctx.fillStyle = gradient;
      ctx.arc(this.x, this.y, this.radius * breath, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  class LightStreak {
    constructor() {
      this.reset();
    }

    reset() {
      this.length = Math.random() * 160 + 120;
      this.speed = Math.random() * 1.6 + 1.2;
      this.angle = -0.8 + Math.random() * 0.3;
      this.thickness = Math.random() * 1.1 + 0.7;
      this.alpha = Math.random() * 0.14 + 0.08;
      this.x = Math.random() * width * 1.2 - width * 0.1;
      this.y = Math.random() * height * 1.1 + height * 0.1;
    }

    update(delta) {
      this.x += Math.cos(this.angle) * this.speed * delta;
      this.y += Math.sin(this.angle) * this.speed * delta;

      if (this.x > width + this.length || this.y < -this.length) {
        this.x = -this.length;
        this.y = height + Math.random() * height * 0.25;
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);

      const gradient = ctx.createLinearGradient(-this.length, 0, 0, 0);
      gradient.addColorStop(0, "rgba(212, 175, 55, 0)");
      gradient.addColorStop(0.7, `rgba(212, 175, 55, ${this.alpha})`);
      gradient.addColorStop(1, `rgba(255, 242, 194, ${this.alpha * 1.3})`);

      ctx.fillStyle = gradient;
      ctx.fillRect(-this.length, -this.thickness * 0.5, this.length, this.thickness);
      ctx.restore();
    }
  }

  class Ripple {
    constructor(x, y, strength = 1) {
      this.x = x;
      this.y = y;
      this.radius = 12;
      this.life = 1;
      this.strength = strength;
    }

    update(delta) {
      this.radius += (2.6 + this.strength * 1.8) * delta;
      this.life -= 0.022 * delta;
      return this.life > 0;
    }

    draw() {
      ctx.beginPath();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = `rgba(212, 175, 55, ${this.life * 0.24})`;
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const createScene = () => {
    const area = width * height;
    const nodeCount = clamp(Math.floor(area / 15000), 60, 120);
    const dustCount = clamp(Math.floor(area / 10000), 36, 140);
    const glowCount = clamp(Math.floor(area / 260000), 3, 6);
    const streakCount = width > 900 ? 4 : width > 600 ? 3 : 2;

    nodes = Array.from({ length: nodeCount }, () => new NodeParticle());
    dust = Array.from({ length: dustCount }, () => new DustParticle());
    glows = Array.from({ length: glowCount }, (_, index) => new GlowOrb(index));
    streaks = Array.from({ length: streakCount }, () => new LightStreak());
    ripples = [];
    trail = [];
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createScene();
  };

  const drawConnections = () => {
    const connectionDistance = Math.min(210, Math.max(width * 0.14, 120));

    for (let a = 0; a < nodes.length; a += 1) {
      for (let b = a + 1; b < nodes.length; b += 1) {
        const dx = nodes[a].x - nodes[b].x;
        const dy = nodes[a].y - nodes[b].y;
        const distance = Math.hypot(dx, dy);

        if (distance > connectionDistance) {
          continue;
        }

        let opacity = 1 - distance / connectionDistance;

        if (pointer.active) {
          const da = Math.hypot(nodes[a].x - pointer.x, nodes[a].y - pointer.y);
          const db = Math.hypot(nodes[b].x - pointer.x, nodes[b].y - pointer.y);
          const pointerBoost = Math.max(0, 1 - Math.min(da, db) / (pointer.radius * 1.2));
          opacity += pointerBoost * 0.26;
        }

        ctx.beginPath();
        ctx.strokeStyle = `rgba(212, 175, 55, ${Math.min(opacity * 0.38, 0.46)})`;
        ctx.lineWidth = 0.65;
        ctx.moveTo(nodes[a].x, nodes[a].y);
        ctx.lineTo(nodes[b].x, nodes[b].y);
        ctx.stroke();
      }
    }
  };

  const drawPointerField = () => {
    trail = trail
      .map((point) => ({ ...point, life: point.life - 0.032 }))
      .filter((point) => point.life > 0);

    if (trail.length > 1) {
      for (let index = 1; index < trail.length; index += 1) {
        const previous = trail[index - 1];
        const current = trail[index];

        ctx.beginPath();
        ctx.strokeStyle = `rgba(212, 175, 55, ${current.life * 0.18})`;
        ctx.lineWidth = current.life * 6;
        ctx.lineCap = "round";
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);
        ctx.stroke();
      }
    }

    if (!pointer.active) {
      return;
    }

    for (let index = 0; index < nodes.length; index += 3) {
      const node = nodes[index];
      const distance = Math.hypot(node.x - pointer.x, node.y - pointer.y);

      if (distance > pointer.radius * 1.15) {
        continue;
      }

      const opacity = 1 - distance / (pointer.radius * 1.15);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(255, 242, 194, ${opacity * 0.16})`;
      ctx.lineWidth = 0.7;
      ctx.moveTo(pointer.x, pointer.y);
      ctx.lineTo(node.x, node.y);
      ctx.stroke();
    }
  };

  const render = (time) => {
    const delta = clamp((time - lastFrame) / 16.666, 0.7, 2.1);
    lastFrame = time;

    ctx.clearRect(0, 0, width, height);

    glows.forEach((orb) => {
      orb.update(time, delta);
      orb.draw(time);
    });

    streaks.forEach((streak) => {
      streak.update(delta);
      streak.draw();
    });

    dust.forEach((mote) => {
      mote.update(time, delta);
      mote.draw(time);
    });

    nodes.forEach((node) => {
      node.update(time, delta);
      node.draw(time);
    });

    drawConnections();
    drawPointerField();

    ripples = ripples.filter((ripple) => {
      const alive = ripple.update(delta);
      ripple.draw();
      return alive;
    });

    rafId = requestAnimationFrame(render);
  };

  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;

    trail.unshift({ x: pointer.x, y: pointer.y, life: 0.9 });
    if (trail.length > 16) {
      trail.length = 16;
    }

    if (performance.now() - pointer.lastRippleAt > 120) {
      ripples.push(new Ripple(pointer.x, pointer.y, 0.8));
      pointer.lastRippleAt = performance.now();
    }
  });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  window.addEventListener("pointerdown", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    ripples.push(new Ripple(pointer.x, pointer.y, 1.8));
  });

  window.addEventListener("resize", resize);
  resize();
  rafId = requestAnimationFrame(render);

  window.addEventListener("beforeunload", () => {
    cancelAnimationFrame(rafId);
  });
}

setupThemeToggle();
setupHeader();
setupRoleRotator();
setupReveal();
setupMetrics();
setupActiveNav();
setupGalleryModels();
setupTilt();
setupContactForm();
setupCanvas();
