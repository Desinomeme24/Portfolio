import { animate, frame, motionValue, press, transformValue } from "motion";
import { threeEffect } from "motion/three";
import * as THREE from "three/webgpu";
import {
  attribute,
  cos,
  mix,
  positionLocal,
  sin,
  time,
  uniform,
  vec3,
} from "three/tsl";

const stage = document.querySelector(".site-background");
const canvas = stage?.querySelector(".site-background-canvas");
const control = document.querySelector(".particle-background-control");

if (stage && canvas instanceof HTMLCanvasElement && control) {
  const PHOTO_URL = new URL("./assets/tokyo-night.png", import.meta.url).href;
  const COLUMNS = 200;
  const globe = uniform(1);
  const globeValue = motionValue(1);
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const globeYaw = Math.random() * Math.PI * 2;

  function highResolutionMix(globeAmount) {
    const amount = Math.max(globeAmount, 0);
    const start = 0.005;
    const end = 0.035;
    const t = Math.min(1, Math.max(0, (amount - start) / (end - start)));
    return 1 - t * t * (3 - 2 * t);
  }

  function runParticleMotion(photoMesh) {
    threeEffect(globe, { value: globeValue });
    threeEffect(photoMesh.material, {
      opacity: transformValue(() => highResolutionMix(globeValue.get())),
    });

    if (prefersReducedMotion) {
      globeValue.set(0);
    } else {
      animate(globeValue, 0, {
        type: "spring",
        stiffness: 55,
        damping: 16,
        mass: 1,
        delay: 0.8,
      });
    }

    const animateGlobe = (formGlobe) => {
      if (prefersReducedMotion) {
        globeValue.set(formGlobe ? 1 : 0);
        return;
      }

      animate(globeValue, formGlobe ? 1 : 0, {
        type: "spring",
        stiffness: formGlobe ? 120 : 70,
        damping: formGlobe ? 18 : 16,
        mass: formGlobe ? 0.9 : 1,
      });
    };

    press(control, () => {
      animateGlobe(true);
      return () => animateGlobe(false);
    });

    let activePointerId = null;
    let holdTimer = 0;
    let holdStartX = 0;
    let holdStartY = 0;
    let hasFormedGlobe = false;

    document.addEventListener("pointerdown", (event) => {
      if (
        !event.isPrimary ||
        (event.pointerType !== "touch" && event.button !== 0)
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      if (
        target?.closest(
          "a, button, input, textarea, select, [contenteditable='true']",
        )
      ) {
        return;
      }

      activePointerId = event.pointerId;
      holdStartX = event.clientX;
      holdStartY = event.clientY;
      hasFormedGlobe = false;
      holdTimer = window.setTimeout(() => {
        if (activePointerId !== event.pointerId) {
          return;
        }

        hasFormedGlobe = true;
        animateGlobe(true);
      }, 220);
    });

    document.addEventListener("pointermove", (event) => {
      if (
        event.pointerId !== activePointerId ||
        hasFormedGlobe ||
        Math.hypot(event.clientX - holdStartX, event.clientY - holdStartY) < 14
      ) {
        return;
      }

      window.clearTimeout(holdTimer);
      activePointerId = null;
    });

    const endBackgroundPress = (event) => {
      if (event.pointerId !== activePointerId) {
        return;
      }

      window.clearTimeout(holdTimer);
      if (hasFormedGlobe) {
        animateGlobe(false);
      }
      activePointerId = null;
      hasFormedGlobe = false;
    };

    document.addEventListener("pointerup", endBackgroundPress);
    document.addEventListener("pointercancel", endBackgroundPress);
    window.addEventListener("blur", () => {
      if (activePointerId !== null) {
        endBackgroundPress({ pointerId: activePointerId });
      }
    });
  }

  function loadPhoto(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        try {
          const source = document.createElement("canvas");
          source.width = image.naturalWidth;
          source.height = image.naturalHeight;

          const context = source.getContext("2d", {
            willReadFrequently: true,
          });

          if (!context) {
            throw new Error("Could not create a 2D context for the portrait.");
          }

          context.drawImage(image, 0, 0);

          const map = new THREE.Texture(image);
          map.colorSpace = THREE.SRGBColorSpace;
          map.needsUpdate = true;

          resolve({
            width: source.width,
            height: source.height,
            pixels: context.getImageData(
              0,
              0,
              source.width,
              source.height,
            ).data,
            map,
          });
        } catch (error) {
          reject(error);
        }
      };

      image.onerror = () => reject(new Error("Could not load the portrait."));
      image.src = url;
    });
  }

  function createParticles(photo) {
    const imageAspect = photo.width / photo.height;
    const rows = Math.round(COLUMNS / imageAspect);
    const count = COLUMNS * rows;
    const imagePositions = new Float32Array(count * 3);
    const globePositions = new Float32Array(count * 3);
    const colours = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const colour = new THREE.Color();

    for (let index = 0; index < count; index += 1) {
      const column = index % COLUMNS;
      const row = Math.floor(index / COLUMNS);
      const sampleX = Math.min(
        photo.width - 1,
        Math.floor(((column + 0.5) / COLUMNS) * photo.width),
      );
      const sampleY = Math.min(
        photo.height - 1,
        Math.floor(((row + 0.5) / rows) * photo.height),
      );
      const pixel = (sampleY * photo.width + sampleX) * 4;
      const offset = index * 3;

      colour.setRGB(
        photo.pixels[pixel] / 255,
        photo.pixels[pixel + 1] / 255,
        photo.pixels[pixel + 2] / 255,
        THREE.SRGBColorSpace,
      );
      colours[offset] = colour.r;
      colours[offset + 1] = colour.g;
      colours[offset + 2] = colour.b;
      phases[index] = Math.random() * Math.PI * 2;
      speeds[index] = 0.7 + Math.random() * 0.35;
    }

    const geometry = new THREE.InstancedBufferGeometry().copy(
      new THREE.PlaneGeometry(1, 1),
    );
    geometry.instanceCount = count;
    geometry.setAttribute(
      "imagePosition",
      new THREE.InstancedBufferAttribute(imagePositions, 3),
    );
    geometry.setAttribute(
      "globePosition",
      new THREE.InstancedBufferAttribute(globePositions, 3),
    );
    geometry.setAttribute(
      "colour",
      new THREE.InstancedBufferAttribute(colours, 3),
    );
    geometry.setAttribute(
      "phase",
      new THREE.InstancedBufferAttribute(phases, 1),
    );
    geometry.setAttribute(
      "speed",
      new THREE.InstancedBufferAttribute(speeds, 1),
    );

    const imagePosition = attribute("imagePosition");
    const spherePosition = attribute("globePosition");
    const phase = attribute("phase");
    const speed = attribute("speed");
    const particleSize = uniform(new THREE.Vector2(0.01, 0.01));
    const turbulence = prefersReducedMotion
      ? vec3(0, 0, 0)
      : vec3(
          sin(time.mul(speed.add(0.6)).add(phase)).mul(0.045),
          cos(time.mul(speed.add(0.37)).add(phase.mul(1.71))).mul(0.035),
          sin(time.mul(speed.add(0.22)).add(phase.mul(2.13))).mul(0.045),
        );
    const material = new THREE.MeshBasicNodeMaterial({
      toneMapped: false,
    });

    material.colorNode = attribute("colour");
    const particleCenter = mix(
      imagePosition,
      spherePosition.add(turbulence),
      globe,
    );
    material.positionNode = particleCenter.add(
      vec3(positionLocal.xy.mul(particleSize), 0),
    );

    return {
      imageAspect,
      columns: COLUMNS,
      rows,
      particleSize,
      object: new THREE.Mesh(geometry, material),
    };
  }

  function createPhotoOverlay(photo) {
    const photoMaterial = new THREE.MeshBasicMaterial({
      map: photo.map,
      toneMapped: false,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      opacity: 0,
    });

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      photoMaterial,
    );
    mesh.renderOrder = 1;
    return mesh;
  }

  function layoutParticles(particles, photoMesh, aspect) {
    const {
      columns,
      imageAspect,
      object,
      particleSize,
      rows,
    } = particles;
    const imageHalfHeight = Math.max(1, aspect / imageAspect);
    const imageHalfWidth = imageHalfHeight * imageAspect;
    const globeRadius = Math.min(0.58, aspect * 0.82);
    const position = object.geometry.getAttribute("imagePosition");
    const sphere = object.geometry.getAttribute("globePosition");
    const yawCos = Math.cos(globeYaw);
    const yawSin = Math.sin(globeYaw);
    const tilt = -0.28;

    for (let index = 0; index < position.count; index += 1) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = (column + 0.5) / columns;
      const y = (row + 0.5) / rows;
      const sphereY = 1 - (index / Math.max(position.count - 1, 1)) * 2;
      const ringRadius = Math.sqrt(Math.max(0, 1 - sphereY * sphereY));
      const angle = index * 2.39996323;
      const sphereX = Math.cos(angle) * ringRadius;
      const sphereZ = Math.sin(angle) * ringRadius;
      const spunX = sphereX * yawCos + sphereZ * yawSin;
      const spunZ = -sphereX * yawSin + sphereZ * yawCos;

      position.setXYZ(
        index,
        (x - 0.5) * imageHalfWidth * 2,
        (0.5 - y) * imageHalfHeight * 2,
        0,
      );
      sphere.setXYZ(
        index,
        spunX * globeRadius,
        (sphereY * Math.cos(tilt) - spunZ * Math.sin(tilt)) * globeRadius,
        (sphereY * Math.sin(tilt) + spunZ * Math.cos(tilt)) * globeRadius,
      );
    }

    position.needsUpdate = true;
    sphere.needsUpdate = true;
    particleSize.value.set(
      ((imageHalfWidth * 2) / columns) * 1.01,
      ((imageHalfHeight * 2) / rows) * 1.01,
    );
    photoMesh.scale.set(imageHalfWidth * 2, imageHalfHeight * 2, 1);
  }

  async function start() {
    const renderer = new THREE.WebGPURenderer({
      canvas,
      antialias: true,
    });
    await renderer.init();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const photo = await loadPhoto(PHOTO_URL);
    const particles = createParticles(photo);
    const photoMesh = createPhotoOverlay(photo);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);

    scene.background = new THREE.Color(0x0c0f1d);
    camera.position.z = 4;
    scene.add(particles.object);
    scene.add(photoMesh);

    const resize = () => {
      const width = Math.max(stage.clientWidth, 1);
      const height = Math.max(stage.clientHeight, 1);
      const aspect = width / height;

      renderer.setSize(width, height, false);
      camera.left = -aspect;
      camera.right = aspect;
      camera.top = 1;
      camera.bottom = -1;
      camera.updateProjectionMatrix();
      layoutParticles(particles, photoMesh, aspect);
    };

    new ResizeObserver(resize).observe(stage);
    resize();
    runParticleMotion(photoMesh);
    stage.dataset.ready = "true";
    frame.render(() => renderer.render(scene, camera), true);
  }

  start().catch((error) => {
    console.error("The hero particle effect could not be initialized.", error);
    delete stage.dataset.ready;
    stage.dataset.error = "true";
    control.disabled = true;
  });
}
