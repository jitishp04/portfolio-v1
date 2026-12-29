"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PARAMETERS } from "@/lib/gaze-net";

const reducedMotion = "(prefers-reduced-motion: reduce)";

/** Whether to animate: not with reduced motion, nor when the visitor is saving data. */
function useAnimated() {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(reducedMotion);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => {
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      return !window.matchMedia(reducedMotion).matches && !connection?.saveData;
    },
    () => false,
  );
}

const toDegrees = (radians: number) => Math.round((radians * 180) / Math.PI);

/** Resolves when the page has loaded and the browser has a quiet moment. */
async function quiet() {
  if (document.readyState !== "complete") {
    await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  }
  await new Promise<unknown>((resolve) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(resolve, { timeout: 2000 });
    else setTimeout(resolve, 200);
  });
}

/**
 * A humanoid that looks at the pointer, moved by a network that learns to as you
 * watch. It starts as a plain picture, so it is there at once and for everyone.
 */
export function HeroVisual() {
  const animated = useAnimated();
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const stats = useRef<HTMLSpanElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const top = overlay.current;
    if (!animated || !el || !top) return;
    let gone = false;
    let stop = () => {};
    /** Back to the picture. */
    const giveUp = () => {
      gone = true;
      stop();
      setLive(false);
    };

    const start = async () => {
      await quiet();
      if (gone) return;
      const { Stage } = await import("./robot/stage");
      if (gone) return;
      const stage = new Stage(el, top, (net, { yaw, pitch }) => {
        if (!stats.current) return;
        const error = ((Math.sqrt(net.loss / 3) * 180) / Math.PI).toFixed(1);
        stats.current.textContent = `${PARAMETERS} weights\nerror ${error}°\nyaw ${toDegrees(yaw)}°\npitch ${toDegrees(-pitch)}°`;
      });
      stop = () => stage.dispose();
      await stage.load("/robot");
      if (gone) return;

      let frame = 0;
      let last = 0;
      const loop = (now: number) => {
        if (!stage.update((now - last) / 1000)) return giveUp();
        last = now;
        frame = requestAnimationFrame(loop);
      };
      // Runs only while the figure is on screen.
      const viewer = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        if (!entry.isIntersecting) return;
        last = performance.now();
        frame = requestAnimationFrame(loop);
      });
      const onPointer = (event: PointerEvent) => stage.look(event.clientX, event.clientY, event.pointerType !== "mouse");
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      stop = () => {
        cancelAnimationFrame(frame);
        viewer.disconnect();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("pointerdown", onPointer);
        stage.dispose();
      };
      // The first frame matches the picture, which it then replaces.
      stage.update(0);
      setLive(true);
      viewer.observe(el);
    };
    el.addEventListener("webglcontextlost", giveUp);
    start().catch(giveUp);

    return () => {
      el.removeEventListener("webglcontextlost", giveUp);
      giveUp();
    };
  }, [animated]);

  return (
    <div aria-hidden className="relative size-full">
      <Image
        src="/robot/large-photo-body.webp"
        alt=""
        fill
        loading="eager"
        fetchPriority="high"
        sizes="(min-width: 1280px) 80vh, 40rem"
        className={live ? "invisible" : undefined}
      />
      <div className={live ? undefined : "invisible"}>
        <canvas ref={canvas} className="absolute inset-0 size-full" />
        <canvas ref={overlay} className="absolute inset-0 size-full" />
      </div>
      <span ref={stats} className="label robot-stats hidden whitespace-pre tabular-nums xl:block" />
    </div>
  );
}
