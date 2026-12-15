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

  // Video Lightbox Modal
  const modal = document.getElementById("video-modal");
  const modalVideo = document.getElementById("modal-video");
  const inlineVideo = document.getElementById("up-pet-video");
  const openModalBtn = document.getElementById("open-video-modal");
  const closeModalBtn = document.getElementById("close-video-modal");

  if (modal && modalVideo && inlineVideo && openModalBtn && closeModalBtn) {
    const openModal = () => {
      const currentTime = inlineVideo.currentTime || 0;
      inlineVideo.pause();
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      modalVideo.currentTime = currentTime;
      modalVideo.play().catch(() => {});
    };

    const closeModal = () => {
      const currentTime = modalVideo.currentTime || 0;
      modalVideo.pause();
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      inlineVideo.currentTime = currentTime;
    };

    openModalBtn.addEventListener("click", openModal);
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

  // Functional Contact Form + WhatsApp shortcut
  const contactForm = document.getElementById("contact-form");
  const submitBtn = document.getElementById("cf-submit");
  const waBtn = document.getElementById("cf-whatsapp");
  const statusEl = document.getElementById("cf-status");

  const WHATSAPP_NUMBER = "5491173668190";
  const CONTACT_EMAIL = "dachsydevs@gmail.com";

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
        const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            nombre: name,
            email,
            telefono: phone || "No informado",
            servicio: service,
            mensaje: message,
            _subject: `Nueva consulta web: ${service} — ${name}`,
            _template: "table",
            _captcha: "false",
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.message || "Error al enviar");
        }

        const isSuccess = data.success === true || data.success === "true";
        const needsActivation =
          typeof data.message === "string" &&
          data.message.toLowerCase().includes("activation");

        if (needsActivation) {
          contactForm.reset();
          showStatus(
            "success",
            `¡Consulta registrada! Como es el primer envío, FormSubmit mandó un email de activación a ${CONTACT_EMAIL} (confirmalo una sola vez).`
          );
          return;
        }

        if (!isSuccess && data.message) {
          throw new Error(data.message);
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
