import "@google/model-viewer";
import type { ModelViewerElement, RGBA } from "@google/model-viewer";
import { createElement, useEffect, useRef, useState } from "react";
import { locale, t } from "./checkoutLocale";

const directions = JSON.stringify({
  "interaction-prompt": "使用鼠标、触摸屏或方向键旋转戒指。",
  left: "左侧", right: "右侧", front: "正面", back: "背面",
  "upper-left": "左上方", "upper-right": "右上方", "upper-front": "前上方", "upper-back": "后上方",
  "lower-left": "左下方", "lower-right": "右下方", "lower-front": "前下方", "lower-back": "后下方",
});

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

export type RingViewerProps = {
  color: Readonly<RGBA>;
  finish: string;
  label: string;
  poster: string;
};

function mixColor(from: Readonly<RGBA>, to: Readonly<RGBA>, amount: number): RGBA {
  return from.map((channel, index) => channel + (to[index] - channel) * amount) as RGBA;
}

export default function RingViewer({ color, finish, label, poster }: RingViewerProps) {
  const ref = useRef<ModelViewerElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(motionPreference.matches);
  const rotating = !paused && !reduced;

  useEffect(() => {
    const viewer = ref.current;
    if (!viewer || failed) return;
    const onPreferenceChange = () => setReduced(motionPreference.matches);
    const handleError = () => setFailed(true);

    // Tapping the ring holds its current angle. A drag or pinch only moves the camera.
    let tap: { x: number; y: number; id: number } | null = null;
    const start = (event: PointerEvent) => {
      tap = event.isPrimary && event.button === 0
        ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
    };
    const cancel = () => { tap = null; };
    const move = (event: PointerEvent) => {
      if (tap && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 6) cancel();
    };
    const toggle = () => {
      if (motionPreference.matches) return;
      viewer.autoRotateDelay = 0;
      setPaused(value => !value);
    };
    const end = (event: PointerEvent) => {
      move(event);
      if (event.pointerId === tap?.id) toggle();
      cancel();
    };
    const onKey = (event: KeyboardEvent) => {
      if (!motionPreference.matches && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        if (!event.repeat) toggle();
      }
    };
    // Start on load, then give the customer time to inspect an angle after a drag.
    const onCameraChange = (event: Event) => {
      if (event instanceof CustomEvent && event.detail.source === "user-interaction") viewer.autoRotateDelay = 2000;
    };
    const controller = new AbortController();
    const options = { signal: controller.signal };
    motionPreference.addEventListener("change", onPreferenceChange, options);
    viewer.addEventListener("error", handleError, options);
    viewer.addEventListener("pointerdown", start, options);
    viewer.addEventListener("pointermove", move, options);
    viewer.addEventListener("pointercancel", cancel, options);
    viewer.addEventListener("pointerup", end, options);
    viewer.addEventListener("keydown", onKey, options);
    viewer.addEventListener("camera-change", onCameraChange, options);
    return () => controller.abort();
  }, [failed]);

  useEffect(() => {
    const viewer = ref.current;
    if (!viewer || failed) return;
    let frame = 0;
    const applyFinish = (animate: boolean) => {
      const band = viewer.model?.getMaterialByName("SPUR Polished Titanium")?.pbrMetallicRoughness;
      const button = viewer.model?.getMaterialByName("SPUR Button Satin Silver")?.pbrMetallicRoughness;
      if (!band || !button) return;
      const from = band.baseColorFactor;
      const buttonFrom = button.baseColorFactor;
      const roughness = band.roughnessFactor;
      const roseGold = finish === "Rose Gold";
      const buttonColor = roseGold ? color : [0.74, 0.77, 0.80, 1] as const;
      const targetRoughness = roseGold ? 0.30 : 0.19;
      const start = performance.now();
      const render = (time: number) => {
        const progress = animate && !reduced ? Math.min(1, Math.max(0, (time - start) / 460)) : 1;
        const amount = 1 - (1 - progress) ** 3;
        band.setBaseColorFactor(mixColor(from, color, amount));
        band.setRoughnessFactor(roughness + (targetRoughness - roughness) * amount);
        button.setBaseColorFactor(mixColor(buttonFrom, buttonColor, amount));
        if (progress < 1) frame = requestAnimationFrame(render);
      };
      render(start);
    };
    const onLoad = () => applyFinish(false);
    if (viewer.loaded) applyFinish(true);
    else viewer.addEventListener("load", onLoad);
    return () => {
      cancelAnimationFrame(frame);
      viewer.removeEventListener("load", onLoad);
    };
  }, [color, finish, reduced, failed]);

  if (failed) return <img key={finish} className="config-finish-photo" src={poster} alt={t(`${label} SPUR ring`, `${label} SPUR 智能戒指`)} />;

  const hint = paused ? t("Tap to resume", "轻触继续旋转") : t("Tap to pause", "轻触暂停旋转");
  const description = t(`Interactive SPUR ring in ${label}`, `${label} SPUR 智能戒指交互预览`);
  const keyboardHint = t("Press Space to pause or resume.", "按空格键暂停或继续旋转。");
  return <>
    {createElement("model-viewer", {
      ref,
      src: "/models/spur-ring.glb?v=lcd",
      poster,
      alt: reduced ? description : `${description}. ${keyboardHint}`,
      a11y: locale === "zh" ? directions : undefined,
      "camera-controls": true,
      "disable-tap": true,
      "camera-orbit": "0deg 90deg 125%",
      "min-camera-orbit": "auto 20deg 80%",
      "max-camera-orbit": "auto 160deg 250%",
      "field-of-view": "28deg",
      "auto-rotate": rotating ? "" : undefined,
      "auto-rotate-delay": 0,
      "rotation-per-second": "6deg",
      "shadow-intensity": "0.42",
      "shadow-softness": "1",
      "environment-image": "neutral",
      "interaction-prompt": "none",
      exposure: "1.25",
      loading: "eager",
      "touch-action": "pan-y",
    })}
    {!reduced && <span className="config-motion-hint" data-paused={paused} aria-hidden="true">{hint}</span>}
  </>;
}
