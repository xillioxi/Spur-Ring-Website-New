import "@google/model-viewer";
import { createElement, useEffect, useRef, useState } from "react";

type Material = { name: string; pbrMetallicRoughness: { setBaseColorFactor: (color: number[]) => void; setRoughnessFactor: (roughness: number) => void } };
type Viewer = HTMLElement & { model?: { materials: Material[] }; jumpCameraToGoal?: () => void };

export type RingViewerProps = {
  color: readonly number[];
  finish: string;
  poster: string;
  orbit: string;
  cameraRevision: number;
  rotating: boolean;
  onInteract: () => void;
};

export default function RingViewer({ color, finish, poster, orbit, cameraRevision, rotating, onInteract }: RingViewerProps) {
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

  if (failed) return <div className="config-model-fallback"><img src={poster} alt={`${finish} SPUR ring`} /><p>The 3D preview is unavailable. You can still configure your order.</p></div>;

  return createElement("model-viewer", {
    ref,
    src: "/models/spur-ring.glb?v=lcd",
    poster,
    alt: `Interactive SPUR ring in ${finish}`,
    "camera-controls": true,
    "camera-orbit": orbit,
    "min-camera-orbit": "auto 20deg 80%",
    "max-camera-orbit": "auto 160deg 250%",
    "field-of-view": "28deg",
    "auto-rotate": rotating ? "" : undefined,
    "auto-rotate-delay": 0,
    "rotation-per-second": "10deg",
    "shadow-intensity": "1.4",
    "shadow-softness": "1",
    "environment-image": "neutral",
    "interaction-prompt": "none",
    exposure: "1.25",
    loading: "eager",
    "touch-action": "pan-y",
    onPointerDown: onInteract,
  });
}
