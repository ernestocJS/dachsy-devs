document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.querySelector(".menu");
  const navLinks = document.querySelector(".links");

  if (menuBtn && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    };

    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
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

    const openModal = (inlineVideo, title) => {
      if (!inlineVideo) return;
      activeInlineVideo = inlineVideo;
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
      if (activeInlineVideo && Number.isFinite(currentTime)) {
        activeInlineVideo.currentTime = currentTime;
      }
    };

    expandBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const videoId = btn.getAttribute("data-open-video");
        const title = btn.getAttribute("data-modal-title");
        openModal(document.getElementById(videoId), title);
      });
    });

    closeModalBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("open")) {
        closeModal();
      }
    });
  }

  // CUBO 1.0 Stage Tabs (Visión / Arquitectura)
  const cuboTabs = document.querySelectorAll("[data-cubo-tab]");
  const cuboCoverPanel = document.getElementById("cubo-panel-cover");
  const cuboBlueprintPanel = document.getElementById("cubo-panel-blueprint");

  if (cuboTabs.length && cuboCoverPanel && cuboBlueprintPanel) {
    cuboTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-cubo-tab");
        cuboTabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });

        if (target === "blueprint") {
          cuboCoverPanel.classList.add("hidden");
          cuboBlueprintPanel.classList.remove("hidden");
        } else {
          cuboBlueprintPanel.classList.add("hidden");
          cuboCoverPanel.classList.remove("hidden");
        }
      });
    });
  }

  // VYRO SPORT Stage Tabs (Demo Home video / Login screen image)
  const vyroTabs = document.querySelectorAll("[data-vyro-tab]");
  const vyroVideoPanel = document.getElementById("vyro-panel-video");
  const vyroLoginPanel = document.getElementById("vyro-panel-login");
  const vyroVideoEl = document.getElementById("vyro-video");

  if (vyroTabs.length && vyroVideoPanel && vyroLoginPanel) {
    vyroTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.getAttribute("data-vyro-tab");
        vyroTabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });

        if (target === "login") {
          if (vyroVideoEl) vyroVideoEl.pause();
          vyroVideoPanel.classList.add("hidden");
          vyroLoginPanel.classList.remove("hidden");
        } else {
          vyroLoginPanel.classList.add("hidden");
          vyroVideoPanel.classList.remove("hidden");
        }
      });
    });
  }

  // Functional Contact Form + WhatsApp shortcut
  const contactForm = document.getElementById("contact-form");
  const submitBtn = document.getElementById("cf-submit");
  const waBtn = document.getElementById("cf-whatsapp");
  const statusEl = document.getElementById("cf-status");

  const WHATSAPP_NUMBER = "5491173668190";
  const CONTACT_EMAIL = "dachsydevs@gmail.com";
  const WEB3FORMS_ACCESS_KEY = "99e6b3a6-91df-4f8e-90f0-ad16c3a8a18e";

  if (contactForm && submitBtn && statusEl) {
    const showStatus = (type, message) => {
      statusEl.className = `form-status show ${type}`;
      statusEl.textContent = message;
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
        contactForm.reset();
        showStatus("success", "Abrimos WhatsApp con tu consulta lista para enviar.");
      });
    }

    contactForm.addEventListener("reset", () => {
      statusEl.className = "form-status";
      statusEl.textContent = "";
    });

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = contactForm.elements.nombre.value.trim();
      const email = contactForm.elements.email.value.trim();
      const phone = contactForm.elements.telefono.value.trim();
      const service = contactForm.elements.servicio.value;
      const message = contactForm.elements.mensaje.value.trim();

      if (!name || !email || !message) {
        showStatus("error", "Completá tu nombre, email y contanos brevemente sobre tu proyecto.");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showStatus("error", "Ingresá un correo electrónico válido para poder responderte.");
        return;
      }

      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando...";
      statusEl.className = "form-status";

      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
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
          "¡Gracias por escribirnos! Recibimos tu consulta y te responderemos a la brevedad."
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
