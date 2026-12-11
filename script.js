import { animate, stagger } from "motion";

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

const stackBoxes = Array.from(
  document.querySelectorAll(".hero-stack .stack-box"),
);

const animateStackBoxes = () => {
  if (
    stackBoxes.length &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    animate(
      stackBoxes,
      {
        opacity: [0, 1],
        y: [-3, 0],
        rotateY: [0, 360],
        scale: [0.6, 1],
      },
      {
        delay: stagger(0.08),
        type: "spring",
        visualDuration: 0.7,
        bounce: 0.3,
      },
    );
  }
};

const observeStackBoxes = () => {
  const stack = document.querySelector(".hero-stack");

  if (
    !stackBoxes.length ||
    !stack ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    animateStackBoxes();
    return;
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        animateStackBoxes();
      }
    },
    { threshold: 0.5 },
  );
  observer.observe(stack);
};

if (introOverlay) {
  introOverlay.addEventListener("animationend", (event) => {
    if (event.animationName === "intro-dismiss") {
      introOverlay.remove();
      observeStackBoxes();
    }
  });
} else {
  observeStackBoxes();
}

const projectGallery = document.querySelector(".project-gallery");
const projectCurtain = document.querySelector(".project-curtain");
const curtainTrigger = document.querySelector(".curtain-trigger");
const curtainCloseButton = document.querySelector(".curtain-close");
const previousProjectButton = document.querySelector(
  "[data-project-previous]",
);
const nextProjectButton = document.querySelector("[data-project-next]");

if (
  projectGallery &&
  projectCurtain &&
  curtainTrigger &&
  curtainCloseButton
) {
  const curtainPanels = Array.from(
    projectCurtain.querySelectorAll(".curtain-panel"),
  );
  let isAnimating = false;
  let transitionTimeout = 0;

  projectCurtain.hidden = false;
  projectGallery.inert = true;
  projectGallery.setAttribute("aria-hidden", "true");

  const afterCurtainTransition = (onComplete) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }

    isAnimating = true;
    let completedPanels = 0;
    let hasCompleted = false;

    const finish = () => {
      if (hasCompleted) {
        return;
      }

      hasCompleted = true;
      isAnimating = false;
      window.clearTimeout(transitionTimeout);
      curtainPanels.forEach((panel) => {
        panel.removeEventListener("transitionend", onPanelTransitionEnd);
      });
      onComplete();
    };

    const onPanelTransitionEnd = (event) => {
      if (event.propertyName !== "transform") {
        return;
      }

      completedPanels += 1;
      if (completedPanels === curtainPanels.length) {
        finish();
      }
    };

    curtainPanels.forEach((panel) => {
      panel.addEventListener("transitionend", onPanelTransitionEnd);
    });
    transitionTimeout = window.setTimeout(finish, 1300);
  };

  curtainTrigger.addEventListener("click", () => {
    if (isAnimating) {
      return;
    }

    const shouldMoveFocus = document.activeElement === curtainTrigger;
    curtainTrigger.setAttribute("aria-expanded", "true");
    curtainTrigger.disabled = true;
    projectGallery.inert = false;
    projectGallery.removeAttribute("aria-hidden");
    projectCurtain.classList.add("is-open");
    afterCurtainTransition(() => {
      projectCurtain.hidden = true;
      curtainCloseButton.hidden = false;

      if (shouldMoveFocus) {
        projectGallery
          .querySelector(".project-card:not([hidden]) .project-link")
          ?.focus();
      }
    });
  });

  curtainCloseButton.addEventListener("click", () => {
    if (isAnimating) {
      return;
    }

    curtainCloseButton.hidden = true;
    projectCurtain.hidden = false;
    projectGallery.inert = true;
    projectGallery.setAttribute("aria-hidden", "true");
    curtainTrigger.setAttribute("aria-expanded", "false");
    curtainTrigger.disabled = false;
    projectCurtain.classList.remove("is-open");
    curtainTrigger.focus();

    afterCurtainTransition(() => {
      curtainTrigger.focus();
    });
  });
}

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

const profilePhotoFrame = document.querySelector(".profile-photo-frame");
const profileLikeButton = document.querySelector(".profile-like");
const profileLikeCount = document.querySelector(".profile-like-number");

if (profilePhotoFrame && profileLikeButton && profileLikeCount) {
  const likePath = profileLikeButton.querySelector("path");
  const likeStorageKey = "desibuilds-profile-liked";
  const heartPath =
    "M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z";
  const baseLikeCount = 1248;
  const canAnimateProfileLike =
    typeof Element.prototype.animate === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isLiked = false;
  let lastPhotoTap = null;

  try {
    isLiked = window.localStorage.getItem(likeStorageKey) === "true";
  } catch (error) {
    console.error("The saved profile like could not be loaded.", error);
  }

  const displayLikeCount = (liked, animateChange = true) => {
    const previous = profileLikeCount.firstElementChild;
    const next = document.createElement("span");
    const count = (baseLikeCount + (liked ? 1 : 0)).toLocaleString("en-US");
    next.textContent = count;

    if (!animateChange || !canAnimateProfileLike) {
      profileLikeCount.replaceChildren(next);
      return;
    }

    profileLikeCount.append(next);
    const direction = liked ? 1 : -1;
    const exitAnimation = previous.animate(
      [
        { transform: "translateY(0)", opacity: 1, filter: "blur(0)" },
        {
          transform: `translateY(${-10 * direction}px)`,
          opacity: 0,
          filter: "blur(4px)",
        },
      ],
      { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    exitAnimation.onfinish = () => previous.remove();
    next.animate(
      [
        {
          transform: `translateY(${10 * direction}px)`,
          opacity: 0,
          filter: "blur(4px)",
        },
        { transform: "translateY(0)", opacity: 1, filter: "blur(0)" },
      ],
      { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  };

  const setProfileLiked = (liked, animateChange = true) => {
    if (liked === isLiked) {
      return;
    }

    isLiked = liked;
    profileLikeButton.setAttribute("aria-pressed", String(liked));
    profileLikeButton.setAttribute(
      "aria-label",
      liked ? "Unlike Matt's photo" : "Like Matt's photo",
    );
    displayLikeCount(liked, animateChange);

    if (likePath) {
      likePath.style.fill = liked ? "#ff3b5c" : "transparent";
      likePath.style.stroke = liked ? "#ff3b5c" : "currentColor";
    }

    if (canAnimateProfileLike && animateChange) {
      profileLikeButton.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }],
        { duration: 360, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
      );
    }

    try {
      window.localStorage.setItem(likeStorageKey, String(liked));
    } catch (error) {
      console.error("The profile like could not be saved.", error);
    }
  };

  const burstHeart = (x, y) => {
    const burst = document.createElement("div");
    burst.className = "profile-like-burst";
    burst.setAttribute("aria-hidden", "true");
    burst.style.left = `${x}px`;
    burst.style.top = `${y}px`;

    const heart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    heart.classList.add("profile-burst-heart");
    heart.setAttribute("viewBox", "0 0 24 24");
    heart.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    path.setAttribute("d", heartPath);
    path.setAttribute("fill", "#ffffff");
    heart.append(path);
    burst.append(heart);
    profilePhotoFrame.append(burst);

    if (canAnimateProfileLike) {
      for (let index = 0; index < 8; index += 1) {
        const angle = (index / 8) * Math.PI * 2 - Math.PI / 2;
        const particle = document.createElement("span");
        particle.className = "profile-burst-particle";
        burst.append(particle);
        particle.animate(
          [
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
            {
              transform: `translate(${Math.cos(angle) * 54}px, ${Math.sin(angle) * 54}px) scale(0)`,
              opacity: 0,
            },
          ],
          { duration: 600, delay: 60, easing: "cubic-bezier(0.2, 0, 0, 1)" },
        );
      }

      heart.animate(
        [
          { transform: "scale(0) rotate(0deg)", opacity: 0 },
          {
            transform: `scale(1) rotate(${Math.random() * 30 - 15}deg)`,
            opacity: 1,
            offset: 0.65,
          },
          { transform: "scale(0.8)", opacity: 0 },
        ],
        { duration: 900, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
      );
    } else {
      burst.classList.add("is-static");
    }

    window.setTimeout(() => burst.remove(), canAnimateProfileLike ? 950 : 500);
  };

  profilePhotoFrame.addEventListener("pointerup", (event) => {
    if (!event.isPrimary || (event.pointerType !== "touch" && event.button !== 0)) {
      return;
    }

    const rect = profilePhotoFrame.getBoundingClientRect();
    const now = performance.now();
    const tap = { x: event.clientX, y: event.clientY, time: now };
    const isDoubleTap =
      lastPhotoTap &&
      now - lastPhotoTap.time < 350 &&
      Math.hypot(tap.x - lastPhotoTap.x, tap.y - lastPhotoTap.y) < 40;

    if (!isDoubleTap) {
      lastPhotoTap = tap;
      return;
    }

    lastPhotoTap = null;
    burstHeart(event.clientX - rect.left, event.clientY - rect.top);
    setProfileLiked(true);
  });

  profileLikeButton.addEventListener("click", () => {
    setProfileLiked(!isLiked);
  });

  if (isLiked) {
    profileLikeButton.setAttribute("aria-pressed", "true");
    profileLikeButton.setAttribute("aria-label", "Unlike Matt's photo");
    if (likePath) {
      likePath.style.fill = "#ff3b5c";
      likePath.style.stroke = "#ff3b5c";
    }
    displayLikeCount(true, false);
  }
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
