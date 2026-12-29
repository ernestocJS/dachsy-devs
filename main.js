document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heroVideo = document.getElementById("hero-video");

  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    } else if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          const modalOpen = document.getElementById("video-modal")?.classList.contains("open");
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              heroVideo.pause();
            } else if (!modalOpen) {
              heroVideo.play().catch(() => {});
            }
          });
        },
        { threshold: 0.15 }
      );
      heroObserver.observe(heroVideo);
    }
  }

  const getFocusableElements = (container) =>
    Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);

  const trapModalFocus = (event, container) => {
    if (event.key !== "Tab" || !container.classList.contains("open")) return;
    const focusable = getFocusableElements(container);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Dark Mode Toggle (persisted in localStorage)
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.dataset.theme = "dark";
    } else {
      delete document.documentElement.dataset.theme;
    }
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Activar modo claro" : "Activar modo oscuro"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#090D18" : "#2d211c");
    }
  };

  // Always open in dark mode when visiting the page (toggle still available during the session)
  applyTheme("dark");

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
    });
  }

  const siteHeader = document.querySelector("header");
  if (siteHeader) {
    let headerTicking = false;

    const syncHeaderState = () => {
      headerTicking = false;
      const isScrolled = window.scrollY > 12;
      siteHeader.classList.toggle("header-scrolled", isScrolled);
      siteHeader.classList.toggle("header-top", !isScrolled);
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!headerTicking) {
          headerTicking = true;
          window.requestAnimationFrame(syncHeaderState);
        }
      },
      { passive: true }
    );

    syncHeaderState();
  }

  const menuBtn = document.querySelector(".menu");
  const navLinks = document.querySelector(".links");

  if (menuBtn && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Abrir menú");
    };

    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!navLinks.classList.contains("open")) return;
      if (navLinks.contains(event.target) || menuBtn.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  // Video Lightbox Modal (supports multiple project videos)
  const modal = document.getElementById("video-modal");
  const modalVideo = document.getElementById("modal-video");
  const modalTitle = document.getElementById("video-modal-title");
  const closeModalBtn = document.getElementById("close-video-modal");
  const expandBtns = document.querySelectorAll("[data-open-video]");

  if (modal && modalVideo && closeModalBtn && expandBtns.length) {
    let activeInlineVideo = null;
    let lastTriggerEl = null;

    const openModal = (inlineVideo, title, triggerEl) => {
      if (!inlineVideo) return;
      activeInlineVideo = inlineVideo;
      lastTriggerEl = triggerEl || document.activeElement;
      const sourceEl = inlineVideo.querySelector("source");
      const src = sourceEl ? sourceEl.getAttribute("src") : inlineVideo.currentSrc;
      const poster = inlineVideo.getAttribute("poster") || "";
      const currentTime = inlineVideo.currentTime || 0;

      inlineVideo.pause();

      if (modalTitle && title) {
        modalTitle.textContent = title;
      }

      if (modalVideo.getAttribute("src") !== src) {
        modalVideo.setAttribute("src", src);
        modalVideo.setAttribute("poster", poster);
        modalVideo.load();
      }

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeModalBtn.focus();

      const syncAndPlay = () => {
        if (currentTime > 0 && Number.isFinite(currentTime)) {
          modalVideo.currentTime = currentTime;
        }
        modalVideo.play().catch(() => {});
      };

      if (modalVideo.readyState >= 1) {
        syncAndPlay();
      } else {
        modalVideo.addEventListener("loadedmetadata", syncAndPlay, { once: true });
      }
    };

    const closeModal = () => {
      const currentTime = modalVideo.currentTime || 0;
      modalVideo.pause();
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (activeInlineVideo && Number.isFinite(currentTime) && modalVideo.readyState >= 1) {
        activeInlineVideo.currentTime = currentTime;
        const inActiveProject =
          activeInlineVideo.closest(".project-featured.is-active") &&
          !activeInlineVideo.closest(".hidden");
        if ((activeInlineVideo.hasAttribute("autoplay") || inActiveProject) && !prefersReducedMotion) {
          activeInlineVideo.play().catch(() => {});
        }
      }
      if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
        lastTriggerEl.focus();
      }
    };

    expandBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const videoId = btn.getAttribute("data-open-video");
        const title = btn.getAttribute("data-modal-title");
        openModal(document.getElementById(videoId), title, btn);
      });
    });

    closeModalBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!modal.classList.contains("open")) return;
      if (event.key === "Escape") closeModal();
      trapModalFocus(event, modal);
    });
  }

  // CUBO 1.0 Interactive Slide Viewer (Inline + Lightbox Modal)
  const cuboSlides = [
    { src: "assets/cubo-slides/slide-01.jpg", title: "Arquitectura y Visión" },
    { src: "assets/cubo-slides/slide-02.jpg", title: "El Ecosistema CUBO" },
    { src: "assets/cubo-slides/slide-03.jpg", title: "Adaptabilidad Multi-Industria" },
    { src: "assets/cubo-slides/slide-04.jpg", title: "Blueprint Arquitectónico" },
    { src: "assets/cubo-slides/slide-05.jpg", title: "Frontend UI con Vite" },
    { src: "assets/cubo-slides/slide-06.jpg", title: "Backend: Monolito Modular" },
    { src: "assets/cubo-slides/slide-07.jpg", title: "Gestión de Datos con Prisma ORM" },
    { src: "assets/cubo-slides/slide-08.jpg", title: "Flujo de Autenticación JWT" },
    { src: "assets/cubo-slides/slide-09.jpg", title: "Síntesis Tecnológica" },
    { src: "assets/cubo-slides/slide-10.jpg", title: "Estado Actual y Visión a Futuro" },
  ];

  const cuboImg = document.getElementById("cubo-slide-img");
  const cuboLabel = document.getElementById("cubo-slide-label");
  const cuboDots = document.getElementById("cubo-dots");
  const cuboPrev = document.getElementById("cubo-prev");
  const cuboNext = document.getElementById("cubo-next");

  const cuboModal = document.getElementById("cubo-modal");
  const cuboModalImg = document.getElementById("cubo-modal-img");
  const cuboModalTitle = document.getElementById("cubo-modal-title");
  const cuboModalDots = document.getElementById("cubo-modal-dots");
  const cuboModalPrev = document.getElementById("cubo-modal-prev");
  const cuboModalNext = document.getElementById("cubo-modal-next");
  const closeCuboModalBtn = document.getElementById("close-cubo-modal");
  const openCuboBtns = [
    document.getElementById("open-cubo-modal"),
  ].filter(Boolean);

  if (cuboImg && cuboLabel && cuboDots) {
    let cuboIndex = 0;
    let lastCuboTriggerEl = null;

    const preloadSlide = (idx) => {
      const normalized = (idx + cuboSlides.length) % cuboSlides.length;
      const pre = new Image();
      pre.src = cuboSlides[normalized].src;
    };

    const buildDots = (container) => {
      if (!container) return [];
      container.innerHTML = "";
      return cuboSlides.map((slide, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slide-dot";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Ir a lámina ${idx + 1}: ${slide.title}`);
        dot.addEventListener("click", () => renderCuboSlide(idx));
        container.appendChild(dot);
        return dot;
      });
    };

    const inlineDotEls = buildDots(cuboDots);
    const modalDotEls = buildDots(cuboModalDots);

    const renderCuboSlide = (nextIdx, shouldPreload = true) => {
      cuboIndex = (nextIdx + cuboSlides.length) % cuboSlides.length;
      const slide = cuboSlides[cuboIndex];
      const labelText = `${cuboIndex + 1} / ${cuboSlides.length} · ${slide.title}`;

      cuboImg.src = slide.src;
      cuboImg.alt = `CUBO 1.0 — Diapositiva ${cuboIndex + 1}: ${slide.title}`;
      cuboLabel.textContent = labelText;

      if (cuboModalImg) {
        cuboModalImg.src = slide.src;
        cuboModalImg.alt = cuboImg.alt;
      }
      if (cuboModalTitle) {
        cuboModalTitle.textContent = `CUBO 1.0 — ${labelText}`;
      }

      inlineDotEls.forEach((dot, i) => {
        dot.classList.toggle("active", i === cuboIndex);
        dot.setAttribute("aria-selected", String(i === cuboIndex));
      });
      modalDotEls.forEach((dot, i) => {
        dot.classList.toggle("active", i === cuboIndex);
        dot.setAttribute("aria-selected", String(i === cuboIndex));
      });

      if (shouldPreload) {
        preloadSlide(cuboIndex + 1);
        preloadSlide(cuboIndex - 1);
      }
    };

    const openCuboModal = (triggerEl) => {
      if (!cuboModal) return;
      lastCuboTriggerEl = triggerEl || document.activeElement;
      renderCuboSlide(cuboIndex);
      cuboModal.classList.add("open");
      cuboModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (closeCuboModalBtn) closeCuboModalBtn.focus();
    };

    const closeCuboModal = () => {
      if (!cuboModal) return;
      cuboModal.classList.remove("open");
      cuboModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastCuboTriggerEl && typeof lastCuboTriggerEl.focus === "function") {
        lastCuboTriggerEl.focus();
      }
    };

    if (cuboPrev) cuboPrev.addEventListener("click", () => renderCuboSlide(cuboIndex - 1));
    if (cuboNext) cuboNext.addEventListener("click", () => renderCuboSlide(cuboIndex + 1));
    if (cuboModalPrev) cuboModalPrev.addEventListener("click", () => renderCuboSlide(cuboIndex - 1));
    if (cuboModalNext) cuboModalNext.addEventListener("click", () => renderCuboSlide(cuboIndex + 1));

    openCuboBtns.forEach((btn) => btn.addEventListener("click", () => openCuboModal(btn)));
    if (closeCuboModalBtn) closeCuboModalBtn.addEventListener("click", closeCuboModal);

    if (cuboModal) {
      cuboModal.addEventListener("click", (event) => {
        if (event.target === cuboModal) closeCuboModal();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (!cuboModal || !cuboModal.classList.contains("open")) return;
      if (event.key === "Escape") closeCuboModal();
      if (event.key === "ArrowLeft") renderCuboSlide(cuboIndex - 1);
      if (event.key === "ArrowRight") renderCuboSlide(cuboIndex + 1);
      trapModalFocus(event, cuboModal);
    });

    renderCuboSlide(0, false);

    if ("IntersectionObserver" in window) {
      const projectsSection = document.getElementById("proyectos");
      if (projectsSection) {
        const preloadObserver = new IntersectionObserver(
          (entries, obs) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              preloadSlide(cuboIndex + 1);
              preloadSlide(cuboIndex - 1);
              obs.disconnect();
            }
          },
          { rootMargin: "200px 0px" }
        );
        preloadObserver.observe(projectsSection);
      }
    }
  }

  // VYRO SPORT Stage Tabs (Demo Home video / Login screen image)
  const vyroTabs = document.querySelectorAll("[data-vyro-tab]");
  const vyroVideoPanel = document.getElementById("vyro-panel-video");
  const vyroLoginPanel = document.getElementById("vyro-panel-login");
  const vyroVideoEl = document.getElementById("vyro-video");

  if (vyroTabs.length && vyroVideoPanel && vyroLoginPanel) {
    const vyroTabList = Array.from(vyroTabs);

    const activateVyroTab = (tab) => {
      const target = tab.getAttribute("data-vyro-tab");
      vyroTabList.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
        t.setAttribute("tabindex", isActive ? "0" : "-1");
      });

      if (target === "login") {
        if (vyroVideoEl) vyroVideoEl.pause();
        vyroVideoPanel.classList.add("hidden");
        vyroLoginPanel.removeAttribute("hidden");
        vyroLoginPanel.classList.remove("hidden");
      } else {
        vyroLoginPanel.classList.add("hidden");
        vyroVideoPanel.classList.remove("hidden");
        if (
          vyroVideoEl &&
          !prefersReducedMotion &&
          vyroVideoEl.closest(".project-featured.is-active")
        ) {
          vyroVideoEl.muted = true;
          if (vyroVideoEl.getAttribute("preload") === "none") {
            vyroVideoEl.setAttribute("preload", "auto");
          }
          vyroVideoEl.play().catch(() => {});
        }
      }
    };

    vyroTabList.forEach((tab, idx) => {
      tab.addEventListener("click", () => activateVyroTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const dir = event.key === "ArrowRight" ? 1 : -1;
        const nextTab = vyroTabList[(idx + dir + vyroTabList.length) % vyroTabList.length];
        activateVyroTab(nextTab);
        nextTab.focus();
      });
    });
  }

  // Projects Sequential Viewer (State-controlled single-project navigation)
  const projectsTrack = document.getElementById("projects-track");
  const projectCards = projectsTrack
    ? Array.from(projectsTrack.querySelectorAll("[data-project-card]"))
    : [];
  const projectsTabsWrap = document.getElementById("projects-tabs");
  const projectTabs = projectsTabsWrap
    ? Array.from(projectsTabsWrap.querySelectorAll("[data-project-index]"))
    : [];
  const projectsCounter = document.getElementById("projects-counter");
  const projectsProgressBar = document.getElementById("projects-progress-bar");
  const prevBtns = [
    document.getElementById("projects-prev"),
    document.getElementById("projects-prev-bottom"),
  ].filter(Boolean);
  const nextBtns = [
    document.getElementById("projects-next"),
    document.getElementById("projects-next-bottom"),
  ].filter(Boolean);

  if (projectsTrack && projectCards.length) {
    let activeProjectIdx = -1;
    let isProjectsSectionVisible = true;

    const primeCardVideos = (idx) => {
      const card = projectCards[idx];
      if (!card) return;
      card.querySelectorAll("video").forEach((vid) => {
        if (vid.getAttribute("preload") === "none") {
          vid.setAttribute("preload", "metadata");
          if (vid.readyState === 0) {
            vid.load();
          }
        }
      });
    };

    const playActiveCardVideo = (card) => {
      if (!card || prefersReducedMotion || !isProjectsSectionVisible) return;
      const modalOpen = document.getElementById("video-modal")?.classList.contains("open");
      if (modalOpen) return;
      card.querySelectorAll("video").forEach((vid) => {
        if (vid.closest(".hidden")) return;
        vid.muted = true;
        if (vid.getAttribute("preload") !== "auto") {
          vid.setAttribute("preload", "auto");
        }
        vid.play().catch(() => {});
      });
    };

    const goToProject = (nextIdx, animate = true) => {
      const total = projectCards.length;
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      if (clamped === activeProjectIdx) return;

      const direction = activeProjectIdx >= 0 && clamped < activeProjectIdx ? "prev" : "next";

      if (activeProjectIdx >= 0 && projectCards[activeProjectIdx]) {
        projectCards[activeProjectIdx].querySelectorAll("video").forEach((vid) => {
          if (!vid.paused) vid.pause();
        });
      }

      activeProjectIdx = clamped;
      const padNum = (n) => String(n).padStart(2, "0");

      projectCards.forEach((card, idx) => {
        const isActive = idx === activeProjectIdx;
        card.classList.remove("slide-in-next", "slide-in-prev");
        card.classList.toggle("is-active", isActive);
        card.setAttribute("aria-hidden", String(!isActive));
        if (isActive) {
          card.removeAttribute("inert");
        } else {
          card.setAttribute("inert", "");
        }

        if (isActive && animate && !prefersReducedMotion) {
          void card.offsetWidth;
          card.classList.add(direction === "prev" ? "slide-in-prev" : "slide-in-next");
        }
      });

      primeCardVideos(activeProjectIdx + 1);
      primeCardVideos(activeProjectIdx - 1);
      if (animate) {
        playActiveCardVideo(projectCards[activeProjectIdx]);
      }

      projectTabs.forEach((tab, idx) => {
        const isActive = idx === activeProjectIdx;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
        tab.setAttribute("tabindex", isActive ? "0" : "-1");

        if (isActive && projectsTabsWrap && projectsTabsWrap.scrollWidth > projectsTabsWrap.clientWidth) {
          const targetTabScroll =
            tab.offsetLeft - projectsTabsWrap.clientWidth / 2 + tab.offsetWidth / 2;
          projectsTabsWrap.scrollTo({
            left: Math.max(0, targetTabScroll),
            behavior: prefersReducedMotion ? "auto" : "smooth",
          });
        }
      });

      if (projectsCounter) {
        const strongEl = projectsCounter.querySelector("strong");
        if (strongEl) {
          strongEl.textContent = padNum(activeProjectIdx + 1);
        } else {
          projectsCounter.textContent = `${padNum(activeProjectIdx + 1)} / ${padNum(total)}`;
        }
      }

      if (projectsProgressBar) {
        projectsProgressBar.style.width = `${((activeProjectIdx + 1) / total) * 100}%`;
      }

      prevBtns.forEach((btn) => {
        btn.disabled = activeProjectIdx <= 0;
      });
      nextBtns.forEach((btn) => {
        btn.disabled = activeProjectIdx >= total - 1;
      });
    };

    prevBtns.forEach((btn) => {
      btn.addEventListener("click", () => goToProject(activeProjectIdx - 1));
    });

    nextBtns.forEach((btn) => {
      btn.addEventListener("click", () => goToProject(activeProjectIdx + 1));
    });

    projectTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        const targetIdx = Number(tab.getAttribute("data-project-index"));
        if (Number.isFinite(targetIdx)) goToProject(targetIdx);
      });
      tab.addEventListener("keydown", (event) => {
        let nextIdx = -1;
        if (event.key === "ArrowRight") nextIdx = (idx + 1) % projectTabs.length;
        else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + projectTabs.length) % projectTabs.length;
        else if (event.key === "Home") nextIdx = 0;
        else if (event.key === "End") nextIdx = projectTabs.length - 1;
        if (nextIdx >= 0) {
          event.preventDefault();
          goToProject(nextIdx);
          projectTabs[nextIdx].focus();
        }
      });
    });

    // Deep links from Soluciones cards into specific Proyectos tabs
    document.querySelectorAll("[data-go-project]").forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetIdx = Number(link.getAttribute("data-go-project"));
        if (!Number.isFinite(targetIdx)) return;
        event.preventDefault();
        goToProject(targetIdx, true);
        const projectsSectionEl = document.getElementById("proyectos");
        if (projectsSectionEl) {
          projectsSectionEl.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      });
    });

    goToProject(0, false);

    if ("IntersectionObserver" in window) {
      const projectsSectionEl = document.getElementById("proyectos");
      if (projectsSectionEl) {
        const projectsVideoObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              isProjectsSectionVisible = entry.isIntersecting;
              const activeCard = projectCards[activeProjectIdx];
              if (!activeCard) return;
              if (!entry.isIntersecting) {
                activeCard.querySelectorAll("video").forEach((vid) => {
                  if (!vid.paused) vid.pause();
                });
              } else {
                playActiveCardVideo(activeCard);
              }
            });
          },
          { threshold: 0.12 }
        );
        projectsVideoObserver.observe(projectsSectionEl);
      }
    }
  }

  // Functional Contact Form + WhatsApp shortcut + Service CTA preselection
  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    document.querySelectorAll("[data-select-service]").forEach((cta) => {
      cta.addEventListener("click", () => {
        const serviceValue = cta.getAttribute("data-select-service");
        const prefillMsg = cta.getAttribute("data-prefill-message");
        const serviceSelect = contactForm.elements.servicio;
        const messageField = contactForm.elements.mensaje;

        if (serviceValue && serviceSelect) {
          serviceSelect.value = serviceValue;
        }
        if (prefillMsg && messageField && !messageField.value.trim()) {
          messageField.value = prefillMsg;
        }
        window.setTimeout(() => {
          contactForm.elements.nombre?.focus({ preventScroll: true });
        }, prefersReducedMotion ? 0 : 350);
      });
    });
  }
  const submitBtn = document.getElementById("cf-submit");
  const waBtn = document.getElementById("cf-whatsapp");
  const statusEl = document.getElementById("cf-status");

  const WHATSAPP_NUMBER = "5491173668190";
  const CONTACT_EMAIL = "dachsydevs@gmail.com";

  if (contactForm && submitBtn && statusEl) {
    const accessKey = contactForm.elements.access_key?.value || "";

    let statusTimer = null;

    const clearStatus = () => {
      if (statusTimer) {
        window.clearTimeout(statusTimer);
        statusTimer = null;
      }
      statusEl.className = "form-status";
      statusEl.textContent = "";
    };

    const showStatus = (type, message, autoHideMs = 0) => {
      if (statusTimer) {
        window.clearTimeout(statusTimer);
        statusTimer = null;
      }
      statusEl.className = `form-status show ${type}`;
      statusEl.textContent = message;
      if (autoHideMs > 0) {
        statusTimer = window.setTimeout(clearStatus, autoHideMs);
      }
    };

    const buildWhatsAppUrl = () => {
      const name = (contactForm.elements.nombre?.value || "").trim();
      const email = (contactForm.elements.email?.value || "").trim();
      const service = (contactForm.elements.servicio?.value || "").trim();
      const message = (contactForm.elements.mensaje?.value || "").trim();

      const lines = ["Hola Dachsy Devs, quiero consultar por un proyecto."];
      if (name) lines.push(`Nombre: ${name}`);
      if (email) lines.push(`Email: ${email}`);
      if (service) lines.push(`Tipo: ${service}`);
      if (message) lines.push(`Consulta: ${message}`);

      return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    };

    if (waBtn) {
      waBtn.addEventListener("click", () => {
        window.open(buildWhatsAppUrl(), "_blank", "noopener,noreferrer");
        showStatus("success", "Abrimos WhatsApp en una nueva pestaña con tu consulta lista para enviar.", 3000);
      });
    }

    const requiredFields = [
      contactForm.elements.nombre,
      contactForm.elements.email,
      contactForm.elements.mensaje,
    ].filter(Boolean);

    const clearFieldInvalid = (field) => {
      field?.removeAttribute("aria-invalid");
    };

    requiredFields.forEach((field) => {
      field.addEventListener("input", () => clearFieldInvalid(field));
    });

    contactForm.addEventListener("reset", () => {
      clearStatus();
      requiredFields.forEach(clearFieldInvalid);
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (contactForm.elements.botcheck?.checked) {
        return;
      }

      requiredFields.forEach(clearFieldInvalid);

      const nameField = contactForm.elements.nombre;
      const emailField = contactForm.elements.email;
      const messageField = contactForm.elements.mensaje;

      const name = nameField.value.trim();
      const email = emailField.value.trim();
      const phone = contactForm.elements.telefono.value.trim();
      const service = contactForm.elements.servicio.value;
      const message = messageField.value.trim();

      const missing = [];
      if (!name) missing.push(nameField);
      if (!email) missing.push(emailField);
      if (!message) missing.push(messageField);

      if (missing.length) {
        missing.forEach((field) => field.setAttribute("aria-invalid", "true"));
        missing[0].focus();
        showStatus("error", "Completá tu nombre, email y contanos brevemente sobre tu proyecto.");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        emailField.setAttribute("aria-invalid", "true");
        emailField.focus();
        showStatus("error", "Ingresá un correo electrónico válido para poder responderte.");
        return;
      }

      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando...";
      clearStatus();

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: accessKey,
            botcheck: false,
            from_name: "Dachsy Devs Web",
            subject: `Nueva consulta web: ${service} — ${name}`,
            name,
            email,
            telefono: phone || "No informado",
            servicio: service,
            message,
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Error al enviar");
        }

        contactForm.reset();
        showStatus(
          "success",
          "¡Gracias por escribirnos! Recibimos tu consulta y te responderemos a la brevedad.",
          3000
        );
      } catch (err) {
        showStatus(
          "error",
          `No pudimos enviar el formulario en este momento. Podés escribirnos directo por WhatsApp (+54 9 11 7366-8190) o a ${CONTACT_EMAIL}.`
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
});
