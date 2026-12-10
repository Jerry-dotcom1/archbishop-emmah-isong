(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px)");
  const header = document.querySelector(".site-header");
  let scrollFrame = 0;

  // Keep the header in normal document flow; sticky positioning avoids a spacer or layout jump.
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    scrollFrame = 0;
  };
  updateHeader();
  window.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
  }, { passive: true });

  const revealTargets = document.querySelectorAll(
    "main h1, main h2, main p, main figure, main img, main article, .featured-card, .greeting-card, .gallery-item, .gallery-video",
  );
  if (!reducedMotion.matches && "IntersectionObserver" in window && revealTargets.length) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

    revealTargets.forEach((element, index) => {
      element.setAttribute("data-reveal", "");
      if (element.matches("article, .gallery-item, .gallery-video")) {
        element.setAttribute("data-reveal-delay", String((index % 3) + 1));
      }
      observer.observe(element);
    });
    // Mark ready only after every observed element has an observer attached.
    root.classList.add("effects-ready");
  }

  if (finePointer.matches && !reducedMotion.matches) {
    root.classList.add("has-pointer");
    const spotlight = document.createElement("div");
    spotlight.className = "cursor-spotlight";
    spotlight.setAttribute("aria-hidden", "true");
    document.body.append(spotlight);

    const dot = document.createElement("div");
    dot.className = "custom-cursor";
    const ring = document.createElement("div");
    ring.className = "custom-cursor custom-cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);

    let pointerX = -100, pointerY = -100;
    let ringX = pointerX, ringY = pointerY;
    let cursorFrame = 0;
    const renderPointer = () => {
      ringX += (pointerX - ringX) * 0.18;
      ringY += (pointerY - ringY) * 0.18;
      const fastPosition = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      const ringPosition = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      dot.style.transform = fastPosition;
      ring.style.transform = ringPosition;
      spotlight.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      if (Math.abs(pointerX - ringX) > 0.5 || Math.abs(pointerY - ringY) > 0.5) {
        cursorFrame = requestAnimationFrame(renderPointer);
      } else {
        ringX = pointerX;
        ringY = pointerY;
        cursorFrame = 0;
      }
    };
    document.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      spotlight.classList.add("is-visible");
      root.classList.add("cursor-ready");
      if (!cursorFrame) cursorFrame = requestAnimationFrame(renderPointer);
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      spotlight.classList.remove("is-visible");
      root.classList.remove("cursor-ready");
    });
    document.addEventListener("pointerover", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const interactive = target?.closest("a, button, input, select, textarea, [role='button'], .gallery-item");
      dot.classList.toggle("is-hovering", Boolean(interactive));
      ring.classList.toggle("is-hovering", Boolean(interactive));
    });

    // Subtle card tilt; preserve each card's existing transforms when the pointer leaves.
    document.querySelectorAll(".journey-card, .featured-card, .greeting-card, .gallery-item, .gallery-video").forEach((card) => {
      card.classList.add("tilt-card");
      let tiltFrame = 0;
      let nextX = 0, nextY = 0;
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        nextX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -4;
        nextY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 4;
        if (tiltFrame) return;
        tiltFrame = requestAnimationFrame(() => {
          card.style.transform = `perspective(900px) rotateX(${nextX}deg) rotateY(${nextY}deg) translateY(-2px)`;
          card.style.boxShadow = "0 14px 34px rgba(0,0,0,.24), 0 0 22px rgba(214,173,80,.08)";
          tiltFrame = 0;
        });
      }, { passive: true });
      card.addEventListener("pointerleave", () => {
        if (tiltFrame) cancelAnimationFrame(tiltFrame);
        tiltFrame = 0;
        card.style.transform = "";
        card.style.boxShadow = "";
      });
    });

    // A conservative selector keeps magnetic motion limited to prominent calls to action.
    document.querySelectorAll(".hero a.button, .hero .cta, .hero .button, .submit-message, .subscribe-button").forEach((button) => {
      button.classList.add("magnetic-button");
      let buttonFrame = 0;
      let moveX = 0, moveY = 0;
      button.addEventListener("pointermove", (event) => {
        const bounds = button.getBoundingClientRect();
        moveX = (event.clientX - bounds.left - bounds.width / 2) * 0.12;
        moveY = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
        if (buttonFrame) return;
        buttonFrame = requestAnimationFrame(() => {
          button.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(1.025)`;
          button.style.boxShadow = "0 0 22px rgba(214,173,80,.2)";
          buttonFrame = 0;
        });
      }, { passive: true });
      button.addEventListener("pointerleave", () => {
        if (buttonFrame) cancelAnimationFrame(buttonFrame);
        buttonFrame = 0;
        button.style.transform = "";
        button.style.boxShadow = "";
      });
    });
  }
})();
