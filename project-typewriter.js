import { animate, inView } from "motion";

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

const createTypewriterSequence = (section, targets, getSpeed) => {
  if (!section || targets.length === 0 || prefersReducedMotion) {
    return;
  }

  const originalTexts = targets.map((target) =>
    target.textContent.replace(/\s+/g, " "),
  );
  const measuredParents = [
    ...new Set(
      targets.map((target) =>
        target.closest("h1, h2, h3, p"),
      ),
    ),
  ].filter(Boolean);

  const updateMeasurements = () => {
    targets.forEach((target, index) => {
      target.textContent = originalTexts[index];
    });

    measuredParents.forEach((parent) => {
      parent.style.minHeight = "";
      parent.style.minHeight = `${parent.getBoundingClientRect().height}px`;
    });

    targets.forEach((target) => {
      target.textContent = "";
      target.classList.remove("is-typing");
    });
  };

  let activeAnimation = null;
  let delayTimer = 0;
  let isInView = false;
  let activeTargetIndex = -1;

  const stopSequence = () => {
    window.clearTimeout(delayTimer);
    activeAnimation?.stop();
    activeAnimation = null;
    activeTargetIndex = -1;
    targets.forEach((target) => {
      target.textContent = "";
      target.classList.remove("is-typing");
    });
  };

  const typeTarget = (index) => {
    if (!isInView) {
      return;
    }

    if (index >= targets.length) {
      activeTargetIndex = -1;
      return;
    }

    const target = targets[index];
    const characters = Array.from(originalTexts[index]);
    let visibleCharacterCount = -1;

    activeTargetIndex = index;
    target.classList.add("is-typing");
    activeAnimation = animate(0, characters.length, {
      duration: Math.max(characters.length * getSpeed(index), 0.1),
      ease: "linear",
      onUpdate: (progress) => {
        const nextCharacterCount = Math.floor(progress);

        if (nextCharacterCount === visibleCharacterCount) {
          return;
        }

        visibleCharacterCount = nextCharacterCount;
        target.textContent = characters.slice(0, nextCharacterCount).join("");
      },
      onComplete: () => {
        target.textContent = originalTexts[index];
        target.classList.remove("is-typing");
        activeAnimation = null;
        delayTimer = window.setTimeout(() => typeTarget(index + 1), 90);
      },
    });
  };

  updateMeasurements();

  let resizeFrame = 0;
  const onResize = () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      const shouldRestart = isInView;
      stopSequence();
      updateMeasurements();

      if (shouldRestart) {
        typeTarget(0);
      }
    });
  };

  window.addEventListener("resize", onResize);

  inView(
    section,
    () => {
      isInView = true;
      stopSequence();
      typeTarget(0);

      return () => {
        isInView = false;
        stopSequence();
      };
    },
    { amount: 0.05 },
  );
};

const heroSection = document.querySelector("#home");
const workSection = document.querySelector("#work");

createTypewriterSequence(
  heroSection,
  heroSection
    ? Array.from(heroSection.querySelectorAll("[data-typewriter]"))
    : [],
  (index) => (index >= 4 ? 0.012 : 0.045),
);

createTypewriterSequence(
  workSection,
  workSection
    ? Array.from(workSection.querySelectorAll("[data-typewriter]"))
    : [],
  (index) => (index === 3 ? 0.009 : 0.045),
);
