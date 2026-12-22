import { useEffect, useRef, useState } from "react";
import { projects } from "@/utils/array-of-projects";
import "@/styles/code-gallery.css";

const positiveModulo = (value: number, divisor: number) =>
  ((value % divisor) + divisor) % divisor;

const cardHeightRatio = 0.68;
const sliceAngleLimit = 1.3;
const dragThreshold = 8;

export default function CurvedCodeGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRegionRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!section || !canvas || !context) {
      setImageError("The project gallery could not be displayed.");
      return;
    }

    let images: Array<HTMLImageElement> = [];
    let width = 0;
    let height = 0;
    let cardWidth = 0;
    let gap = 0;
    let position = 0;
    let target = 0;
    let frameId = 0;
    let previousFrameTime = 0;
    let wheelTimer = 0;
    let clickSuppressionTimer = 0;
    let pointerId: number | null = null;
    let previousPointerX = 0;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let dragged = false;
    let gestureCancelled = false;
    let suppressClick = false;
    let reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const wheelOptions: AddEventListenerOptions = { passive: false };
    const pointerMoveOptions: AddEventListenerOptions = {
      passive: false,
    };
    const projectCount = projects.length;

    const projectEdge = (x: number) => {
      const angle = x / (2.15 * cardWidth);
      const scale =
        (1.85 * cardWidth) /
        (1.85 * cardWidth + 2.15 * cardWidth * (1 - Math.cos(angle)));

      return {
        angle,
        scale,
        screenX: width / 2 + 2.15 * cardWidth * Math.sin(angle) * scale,
      };
    };

    const updateLinks = () => {
      if (cardWidth === 0) return;

      const firstIndex = Math.floor(position) - 4;

      for (let slot = 0; slot < 9; slot += 1) {
        const anchor = linkRefs.current[slot];
        if (!anchor) continue;

        const cardIndex = firstIndex + slot;
        const projectIndex = positiveModulo(cardIndex, projectCount);
        const project = projects[projectIndex];
        const center = (cardIndex - position) * (cardWidth + gap);
        const leftEdge = projectEdge(center - cardWidth / 2);
        const rightEdge = projectEdge(center + cardWidth / 2);

        if (
          leftEdge.angle > sliceAngleLimit ||
          rightEdge.angle < -sliceAngleLimit
        ) {
          anchor.style.display = "none";
          anchor.tabIndex = -1;
          continue;
        }

        const scale = (leftEdge.scale + rightEdge.scale) / 2;
        const left = leftEdge.screenX;
        const right = rightEdge.screenX;
        const top = height / 2 - (cardWidth * cardHeightRatio * scale) / 2;

        anchor.href = project.urlFile;
        anchor.setAttribute(
          "aria-label",
          `${project.titleProject}, open ${project.sourceFile} on GitHub`,
        );
        anchor.style.display = "block";
        anchor.style.left = `${left}px`;
        anchor.style.top = `${top}px`;
        anchor.style.width = `${right - left}px`;
        anchor.style.height = `${cardWidth * cardHeightRatio * scale}px`;
        anchor.tabIndex = right > 0 && left < width ? 0 : -1;
      }

      const centeredProject =
        projects[positiveModulo(Math.round(position), projectCount)];

      if (liveRegionRef.current?.textContent !== centeredProject.titleProject) {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = centeredProject.titleProject;
        }
      }
    };

    const draw = () => {
      if (!images.length || cardWidth === 0) return;

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);

      const firstIndex = Math.floor(position) - 4;
      const lastIndex = Math.floor(position) + 4;
      const sliceCount = Math.ceil(cardWidth / 5);
      const sourceAspect = 1 / cardHeightRatio;

      for (let cardIndex = firstIndex; cardIndex <= lastIndex; cardIndex += 1) {
        const image = images[positiveModulo(cardIndex, projectCount)];
        const center = (cardIndex - position) * (cardWidth + gap);
        let sourceWidth = image.width;
        let sourceHeight = image.height;

        if (sourceWidth / sourceHeight < sourceAspect) {
          sourceHeight = sourceWidth / sourceAspect;
        } else {
          sourceWidth = sourceHeight * sourceAspect;
        }

        const sourceX = (image.width - sourceWidth) / 2;
        const sourceY = (image.height - sourceHeight) / 2;

        for (let slice = 0; slice < sliceCount; slice += 1) {
          const stripLeft =
            center - cardWidth / 2 + (cardWidth * slice) / sliceCount;
          const stripRight =
            center - cardWidth / 2 + (cardWidth * (slice + 1)) / sliceCount;
          const leftEdge = projectEdge(stripLeft);
          const rightEdge = projectEdge(stripRight);

          if (
            leftEdge.angle > sliceAngleLimit ||
            rightEdge.angle < -sliceAngleLimit
          ) {
            continue;
          }

          const scale = (leftEdge.scale + rightEdge.scale) / 2;
          const sourceSliceX = sourceX + (sourceWidth * slice) / sliceCount;

          context.drawImage(
            image,
            sourceSliceX,
            sourceY,
            sourceWidth / sliceCount,
            sourceHeight,
            leftEdge.screenX,
            height / 2 - (cardWidth * cardHeightRatio * scale) / 2,
            rightEdge.screenX - leftEdge.screenX + 0.45,
            cardWidth * cardHeightRatio * scale,
          );
        }
      }

      updateLinks();
    };

    const animate = (time: number) => {
      frameId = 0;

      if (reducedMotion) {
        position = target;
      } else {
        const elapsed = Math.min(time - previousFrameTime, 60);
        const factor = 1 - Math.exp(-elapsed / 100);
        position += (target - position) * factor;
        previousFrameTime = time;

        if (Math.abs(target - position) < 0.00035) {
          position = target;
        }
      }

      draw();

      if (Math.abs(target - position) >= 0.00035) {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const scheduleFrame = () => {
      if (reducedMotion) {
        position = target;
        draw();
        return;
      }

      if (!frameId) {
        previousFrameTime = performance.now();
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const resize = () => {
      const bounds = section.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      cardWidth =
        width < 650 ? width * 0.81 : Math.min(width * 0.59, height * 1.18);
      gap = cardWidth * 0.068;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      draw();
    };

    const snap = () => {
      window.clearTimeout(wheelTimer);
      wheelTimer = 0;
      target = Math.round(target);
      scheduleFrame();
    };

    const setClickSuppression = (suppress: boolean) => {
      suppressClick = suppress;
      window.clearTimeout(clickSuppressionTimer);
      clickSuppressionTimer = 0;

      if (suppress) {
        clickSuppressionTimer = window.setTimeout(() => {
          suppressClick = false;
          clickSuppressionTimer = 0;
        }, 0);
      }
    };

    const onWheel = (event: WheelEvent) => {
      const multiplier =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? height
            : 1;
      const deltaX = event.deltaX * multiplier;
      const deltaY = event.deltaY * multiplier;
      const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;

      if (delta === 0) return;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        event.preventDefault();
      }
      target += delta / Math.max(280, 0.48 * width);
      scheduleFrame();
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(snap, 180);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;

      setClickSuppression(false);
      pointerId = event.pointerId;
      previousPointerX = event.clientX;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      dragged = false;
      gestureCancelled = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;

      const totalDeltaX = pointerStartX - event.clientX;
      const totalDeltaY = pointerStartY - event.clientY;

      if (!dragged && !gestureCancelled) {
        if (
          Math.max(Math.abs(totalDeltaX), Math.abs(totalDeltaY)) < dragThreshold
        ) {
          return;
        }

        if (Math.abs(totalDeltaX) <= Math.abs(totalDeltaY) * 1.15) {
          gestureCancelled = true;
          return;
        }

        dragged = true;
        section.setPointerCapture(event.pointerId);
      }

      if (!dragged) return;

      const delta = previousPointerX - event.clientX;
      previousPointerX = event.clientX;
      target += delta / Math.max(180, 0.56 * width);
      event.preventDefault();
      scheduleFrame();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;

      const shouldSuppressClick = dragged || gestureCancelled;
      pointerId = null;

      if (section.hasPointerCapture(event.pointerId)) {
        section.releasePointerCapture(event.pointerId);
      }

      if (dragged) snap();
      setClickSuppression(shouldSuppressClick);
      dragged = false;
      gestureCancelled = false;
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;

      const shouldSuppressClick = dragged || gestureCancelled;
      pointerId = null;
      if (section.hasPointerCapture(event.pointerId)) {
        section.releasePointerCapture(event.pointerId);
      }
      if (dragged) snap();
      setClickSuppression(shouldSuppressClick);
      dragged = false;
      gestureCancelled = false;
    };

    const onLostPointerCapture = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;

      const shouldSuppressClick = dragged || gestureCancelled;
      pointerId = null;
      if (dragged) snap();
      setClickSuppression(shouldSuppressClick);
      dragged = false;
      gestureCancelled = false;
    };

    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClick || event.detail === 0) return;

      event.preventDefault();
      event.stopPropagation();
      setClickSuppression(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        target = Math.round(target) + 1;
        scheduleFrame();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        target = Math.round(target) - 1;
        scheduleFrame();
      }
    };

    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;

      if (reducedMotion) {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        position = target;
        draw();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    resizeObserver.observe(section);
    section.addEventListener("wheel", onWheel, wheelOptions);
    section.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, pointerMoveOptions);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    section.addEventListener("lostpointercapture", onLostPointerCapture);
    section.addEventListener("click", onClickCapture, true);
    section.addEventListener("keydown", onKeyDown);
    motionPreference.addEventListener("change", onMotionPreferenceChange);

    const imagePromises = projects.map((project) => {
      const image = new Image();
      image.src = project.imageSrc;
      return image.decode().then(() => image);
    });

    void Promise.all(imagePromises)
      .then((decodedImages) => {
        images = decodedImages;
        resize();
      })
      .catch((error: unknown) => {
        setImageError(
          error instanceof Error
            ? `Project captures could not be loaded: ${error.message}`
            : "Project captures could not be loaded.",
        );
      });

    return () => {
      resizeObserver.disconnect();
      section.removeEventListener("wheel", onWheel, wheelOptions);
      section.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener(
        "pointermove",
        onPointerMove,
        pointerMoveOptions,
      );
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      section.removeEventListener("lostpointercapture", onLostPointerCapture);
      section.removeEventListener("click", onClickCapture, true);
      section.removeEventListener("keydown", onKeyDown);
      motionPreference.removeEventListener("change", onMotionPreferenceChange);
      window.clearTimeout(wheelTimer);
      window.clearTimeout(clickSuppressionTimer);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="code-gallery"
      role="region"
      aria-label="TanStack Query project code gallery"
      tabIndex={0}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
      {Array.from({ length: 9 }, (_, slot) => (
        <a
          key={slot}
          draggable={false}
          ref={(element) => {
            linkRefs.current[slot] = element;
          }}
          className="code-gallery__link"
          href={projects[slot]?.urlFile}
          target="_blank"
          rel="noreferrer"
          tabIndex={-1}
          aria-label="Open project source on GitHub"
        />
      ))}
      <span
        ref={liveRegionRef}
        className="code-gallery__live"
        aria-live="polite"
      />
      {imageError && (
        <p className="code-gallery__error" role="alert">
          {imageError}
        </p>
      )}
    </section>
  );
}
