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

const cursorCanvas = document.querySelector(".cursor-trail");
const canShowCursorTrail =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (cursorCanvas instanceof HTMLCanvasElement && canShowCursorTrail) {
  const context = cursorCanvas.getContext("2d");

  if (context) {
    const particles = [];
    let previousPoint = null;
    let animationFrame = 0;

    const resizeCanvas = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      cursorCanvas.width = Math.round(window.innerWidth * pixelRatio);
      cursorCanvas.height = Math.round(window.innerHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const drawTrail = (timestamp) => {
      animationFrame = 0;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      context.globalCompositeOperation = "lighter";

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

        const radius = particle.radius * (0.25 + progress * 0.75);
        const opacity = progress * 0.78;
        context.globalAlpha = opacity;
        context.shadowBlur = radius * 3;
        context.shadowColor = `hsl(${particle.hue} 100% 62%)`;
        context.fillStyle = `hsl(${particle.hue} 100% 62%)`;
        context.beginPath();
        context.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
      context.shadowBlur = 0;

      if (particles.length > 0) {
        animationFrame = window.requestAnimationFrame(drawTrail);
      }
    };

    const addParticle = (x, y, hue, movementX, movementY) => {
      particles.push({
        x,
        y,
        hue,
        createdAt: performance.now(),
        lifetime: 560 + Math.random() * 300,
        radius: 4 + Math.random() * 6,
        velocityX: movementX * -0.035 + (Math.random() - 0.5) * 0.45,
        velocityY: movementY * -0.035 + (Math.random() - 0.5) * 0.45,
      });

      if (particles.length > 220) {
        particles.splice(0, particles.length - 220);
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
        addParticle(event.clientX, event.clientY, 35, 0, 0);
        return;
      }

      const movementX = event.clientX - previousPoint.x;
      const movementY = event.clientY - previousPoint.y;
      const distance = Math.hypot(movementX, movementY);
      const steps = Math.min(28, Math.max(1, Math.ceil(distance / 6)));

      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        const hue = 320 + progress * 75 + (Math.random() - 0.5) * 12;

        addParticle(
          previousPoint.x + movementX * progress,
          previousPoint.y + movementY * progress,
          hue,
          movementX,
          movementY,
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

document.querySelectorAll(".project-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") {
      return;
    }

    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
  });
});
