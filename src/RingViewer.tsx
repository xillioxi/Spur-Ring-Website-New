import "@google/model-viewer";
import { createElement, useEffect, useRef, useState } from "react";
import { locale, t } from "./checkoutLocale";

const directions = JSON.stringify({
  "interaction-prompt": "使用鼠标、触摸屏或方向键旋转戒指。",
  left: "左侧", right: "右侧", front: "正面", back: "背面",
  "upper-left": "左上方", "upper-right": "右上方", "upper-front": "前上方", "upper-back": "后上方",
  "lower-left": "左下方", "lower-right": "右下方", "lower-front": "前下方", "lower-back": "后下方",
});

type Material = { name: string; pbrMetallicRoughness: { setBaseColorFactor: (color: number[]) => void; setRoughnessFactor: (roughness: number) => void } };
type Viewer = HTMLElement & { model?: { materials: Material[] }; jumpCameraToGoal?: () => void };

export type RingViewerProps = {
  color: readonly number[];
  finish: string;
  label: string;
  poster: string;
  orbit: string;
  cameraRevision: number;
  rotating: boolean;
  onInteract: () => void;
};

export default function RingViewer({ color, finish, label, poster, orbit, cameraRevision, rotating, onInteract }: RingViewerProps) {
  const ref = useRef<Viewer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    ref.current?.setAttribute("camera-orbit", orbit);
    ref.current?.jumpCameraToGoal?.();
  }, [orbit, cameraRevision]);

  useEffect(() => {
    const viewer = ref.current;
    if (!viewer) return;
    const applyFinish = () => {
      const materials = viewer.model?.materials;
      const band = materials?.find((material) => material.name === "SPUR Polished Titanium")?.pbrMetallicRoughness;
      const button = materials?.find((material) => material.name === "SPUR Button Satin Silver")?.pbrMetallicRoughness;
      const roseGold = finish === "Rose Gold";
      band?.setBaseColorFactor([...color]);
      band?.setRoughnessFactor(roseGold ? 0.30 : 0.19);
      button?.setBaseColorFactor(roseGold ? [...color] : [0.74, 0.77, 0.80, 1]);
    };
    const handleError = () => setFailed(true);
    viewer.addEventListener("load", applyFinish);
    viewer.addEventListener("error", handleError);
    applyFinish();
    return () => {
      viewer.removeEventListener("load", applyFinish);
      viewer.removeEventListener("error", handleError);
    };
  }, [color, finish]);

  if (failed) return <div className="config-model-fallback" role="status"><p>{t("The 3D preview is unavailable. You can still configure your order.", "暂时无法显示 3D 预览。你仍可查看照片并继续选购。")}</p></div>;

  return createElement("model-viewer", {
    ref,
    src: "/models/spur-ring.glb?v=lcd",
    poster,
    alt: t(`Interactive SPUR ring in ${label}`, `${label} SPUR 智能戒指 3D 交互预览`),
    a11y: locale === "zh" ? directions : undefined,
    "camera-controls": true,
    "camera-orbit": orbit,
    "min-camera-orbit": "auto 20deg 80%",
    "max-camera-orbit": "auto 160deg 250%",
    "field-of-view": "28deg",
    "auto-rotate": rotating ? "" : undefined,
    "auto-rotate-delay": 0,
    "rotation-per-second": "10deg",
    "shadow-intensity": "0.42",
    "shadow-softness": "1",
    "environment-image": "neutral",
    "interaction-prompt": "none",
    exposure: "1.25",
    loading: "eager",
    "touch-action": "pan-y",
    onPointerDown: onInteract,
  });
}
