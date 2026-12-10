const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const currentYear = document.querySelector("#current-year");
const clockTime = document.querySelector(".timezone-time");
const clockDate = document.querySelector(".timezone-date");
const introOverlay = document.querySelector(".intro-overlay");

if (clockTime && clockDate) {
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const updateClock = () => {
    const now = new Date();
    clockTime.textContent = timeFormatter.format(now);
    clockTime.dateTime = now.toISOString();
    clockDate.textContent = dateFormatter.format(now);
  };

  updateClock();
  window.setInterval(updateClock, 1000);
}

if (introOverlay) {
  introOverlay.addEventListener("animationend", (event) => {
    if (event.animationName === "intro-dismiss") {
      introOverlay.remove();
    }
  });
}

const projectGallery = document.querySelector(".project-gallery");
const previousProjectButton = document.querySelector(
  "[data-project-previous]",
);
const nextProjectButton = document.querySelector("[data-project-next]");

if (projectGallery && previousProjectButton && nextProjectButton) {
  let activeProjectIndex = 0;

  const updateProjectCarousel = () => {
    const projectCards = Array.from(
      projectGallery.querySelectorAll(".project-card"),
    );

    activeProjectIndex = Math.min(
      activeProjectIndex,
      Math.max(0, projectCards.length - 1),
    );
    const formattedIndex = String(activeProjectIndex + 1).padStart(2, "0");
    const formattedTotal = String(projectCards.length).padStart(2, "0");
    const counterText = `${formattedIndex} / ${formattedTotal}`;
    const counterLabel = `Project ${formattedIndex} of ${formattedTotal}`;

    projectCards.forEach((card, index) => {
      card.hidden = index !== activeProjectIndex;
      const counter = card.querySelector(".project-counter");

      if (counter) {
        counter.textContent = counterText;
        counter.setAttribute("aria-label", counterLabel);
      }
    });

    previousProjectButton.disabled =
      projectCards.length < 2 || activeProjectIndex === 0;
    nextProjectButton.disabled =
      projectCards.length < 2 || activeProjectIndex === projectCards.length - 1;
  };

  previousProjectButton.addEventListener("click", () => {
    activeProjectIndex -= 1;
    updateProjectCarousel();
  });

  nextProjectButton.addEventListener("click", () => {
    activeProjectIndex += 1;
    updateProjectCarousel();
  });

  updateProjectCarousel();
  new MutationObserver(updateProjectCarousel).observe(projectGallery, {
    childList: true,
  });
}

const cursorCanvas = document.querySelector(".cursor-trail");
const canShowCursorTrail =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (cursorCanvas instanceof HTMLCanvasElement && canShowCursorTrail) {
  const context = cursorCanvas.getContext("2d");

  if (context) {
    const spriteSize = 48;
    const glowColors = [
      [255, 75, 160],
      [255, 103, 134],
      [255, 148, 87],
      [255, 205, 87],
    ];
    const glowSprites = document.createElement("canvas");
    glowSprites.width = spriteSize * glowColors.length;
    glowSprites.height = spriteSize;
    const glowContext = glowSprites.getContext("2d");
    const particles = [];
    let previousPoint = null;
    let animationFrame = 0;
    let lastBounds = null;

    if (glowContext) {
      glowColors.forEach(([red, green, blue], index) => {
        const centerX = index * spriteSize + spriteSize / 2;
        const centerY = spriteSize / 2;
        const gradient = glowContext.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          spriteSize / 2,
        );
        const color = `${red}, ${green}, ${blue}`;

        gradient.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        gradient.addColorStop(0.16, `rgba(${color}, 0.95)`);
        gradient.addColorStop(0.55, `rgba(${color}, 0.3)`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);
        glowContext.fillStyle = gradient;
        glowContext.fillRect(
          index * spriteSize,
          0,
          spriteSize,
          spriteSize,
        );
      });
    } else {
      console.error("The cursor trail glow sprites could not be initialized.");
    }

    const resizeCanvas = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
      cursorCanvas.width = Math.round(window.innerWidth * pixelRatio);
      cursorCanvas.height = Math.round(window.innerHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      lastBounds = null;
    };

    const drawTrail = (timestamp) => {
      animationFrame = 0;
      let currentBounds = null;

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        const progress =
          1 - (timestamp - particle.createdAt) / particle.lifetime;

        if (progress <= 0) {
          particles.splice(index, 1);
          continue;
        }

        particle.x += particle.velocityX;
        particle.y += particle.velocityY;
        particle.velocityX *= 0.985;
        particle.velocityY *= 0.985;

        particle.size = particle.radius * 5 * (0.25 + progress * 0.75);
        particle.opacity = progress * 0.78;
        const halfSize = particle.size / 2 + 1;

        if (currentBounds) {
          currentBounds.left = Math.min(currentBounds.left, particle.x - halfSize);
          currentBounds.top = Math.min(currentBounds.top, particle.y - halfSize);
          currentBounds.right = Math.max(currentBounds.right, particle.x + halfSize);
          currentBounds.bottom = Math.max(
            currentBounds.bottom,
            particle.y + halfSize,
          );
        } else {
          currentBounds = {
            left: particle.x - halfSize,
            top: particle.y - halfSize,
            right: particle.x + halfSize,
            bottom: particle.y + halfSize,
          };
        }
      }

      const clearLeft = Math.min(
        lastBounds ? lastBounds.left : Infinity,
        currentBounds ? currentBounds.left : Infinity,
      );
      const clearTop = Math.min(
        lastBounds ? lastBounds.top : Infinity,
        currentBounds ? currentBounds.top : Infinity,
      );
      const clearRight = Math.max(
        lastBounds ? lastBounds.right : -Infinity,
        currentBounds ? currentBounds.right : -Infinity,
      );
      const clearBottom = Math.max(
        lastBounds ? lastBounds.bottom : -Infinity,
        currentBounds ? currentBounds.bottom : -Infinity,
      );

      if (clearLeft !== Infinity) {
        context.clearRect(
          clearLeft,
          clearTop,
          clearRight - clearLeft,
          clearBottom - clearTop,
        );
      }

      context.globalCompositeOperation = "lighter";
      particles.forEach((particle) => {
        context.globalAlpha = particle.opacity;
        if (glowContext) {
          context.drawImage(
            glowSprites,
            particle.colorIndex * spriteSize,
            0,
            spriteSize,
            spriteSize,
            particle.x - particle.size / 2,
            particle.y - particle.size / 2,
            particle.size,
            particle.size,
          );
        }
      });

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      lastBounds = currentBounds;

      if (particles.length > 0) {
        animationFrame = window.requestAnimationFrame(drawTrail);
      } else {
        lastBounds = null;
      }
    };

    const addParticle = (
      x,
      y,
      colorIndex,
      directionX,
      directionY,
      createdAt,
    ) => {
      particles.push({
        x,
        y,
        colorIndex,
        createdAt,
        lifetime: 400 + Math.random() * 180,
        radius: 3.5 + Math.random() * 2.5,
        velocityX: directionX * -0.18 + (Math.random() - 0.5) * 0.25,
        velocityY: directionY * -0.18 + (Math.random() - 0.5) * 0.25,
      });

      if (particles.length > 96) {
        particles.splice(0, particles.length - 96);
      }

      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(drawTrail);
      }
    };

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") {
        return;
      }

      if (!previousPoint) {
        previousPoint = { x: event.clientX, y: event.clientY };
        addParticle(event.clientX, event.clientY, 3, 0, 0, performance.now());
        return;
      }

      const movementX = event.clientX - previousPoint.x;
      const movementY = event.clientY - previousPoint.y;
      const distance = Math.hypot(movementX, movementY);
      if (distance < 1) {
        return;
      }

      const directionX = movementX / distance;
      const directionY = movementY / distance;
      const steps = Math.min(18, Math.ceil(distance / 8));
      const createdAt = performance.now();

      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        const colorIndex = Math.round(progress * (glowColors.length - 1));

        addParticle(
          previousPoint.x + movementX * progress,
          previousPoint.y + movementY * progress,
          colorIndex,
          directionX,
          directionY,
          createdAt,
        );
      }

      previousPoint = { x: event.clientX, y: event.clientY };
    });
    window.addEventListener("pointerleave", () => {
      previousPoint = null;
    });
    resizeCanvas();
  } else {
    console.error(
      "The cursor trail could not initialize because Canvas 2D is unavailable.",
    );
  }
}

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.dataset.theme === "light";
  const nextTheme = isLight ? "dark" : "light";

  document.documentElement.dataset.theme = nextTheme;
  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute("content", nextTheme === "light" ? "#f5f5f2" : "#0c1220");
  themeToggle.setAttribute("aria-pressed", String(nextTheme === "light"));
  themeToggle.setAttribute(
    "aria-label",
    nextTheme === "light" ? "Switch to dark theme" : "Switch to light theme",
  );
  themeToggle.querySelector(".theme-label").textContent =
    nextTheme === "light" ? "Dark mode" : "Light mode";
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Open navigation" : "Close navigation",
  );
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
    menuToggle.focus();
  }
});

currentYear.textContent = String(new Date().getFullYear());
