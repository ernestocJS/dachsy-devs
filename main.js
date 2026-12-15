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
});
