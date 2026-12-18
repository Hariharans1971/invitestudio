"use client";
import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const flapShape = new THREE.Shape();
flapShape.moveTo(-1.82, 0);
flapShape.lineTo(1.82, 0);
flapShape.lineTo(0, -1.42);
flapShape.closePath();

const pocketShape = new THREE.Shape();
pocketShape.moveTo(-1.82, 1.18);
pocketShape.lineTo(0, -0.14);
pocketShape.lineTo(1.82, 1.18);
pocketShape.lineTo(1.82, -1.18);
pocketShape.lineTo(-1.82, -1.18);
pocketShape.closePath();

function drawCardTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1440;
  c.height = 960;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1440, 960);

  // Clean architectural frame
  ctx.strokeStyle = "#0f5132";
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 1344, 864);
  ctx.strokeStyle = "#c9c4b8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, 1312, 832);

  // Top monogram mark
  ctx.save();
  ctx.translate(720, 150);
  ctx.strokeStyle = "#0f5132";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#0f5132";
  ctx.textAlign = "center";
  ctx.font = "700 22px Plus Jakarta Sans, Inter, sans-serif";
  ctx.fillText("M · L", 0, 8);
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#0f5132";
  ctx.font = "600 24px Inter, system-ui, sans-serif";
  ctx.fillText("YOU ARE INVITED", 720, 250);

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 104px Plus Jakarta Sans, Inter, system-ui, sans-serif";
  ctx.fillText("Maya & Liam", 720, 390);

  ctx.fillStyle = "#475569";
  ctx.font = "500 32px Inter, system-ui, sans-serif";
  ctx.fillText("Celebrate with us — click any line to edit in studio", 720, 470);

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(460, 535);
  ctx.lineTo(980, 535);
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  ctx.font = "600 30px Inter, system-ui, sans-serif";
  ctx.fillText("SATURDAY, 14 NOV 2026 - 6:00 PM", 720, 625);
  ctx.fillStyle = "#475569";
  ctx.font = "400 28px Inter, system-ui, sans-serif";
  ctx.fillText("Glasshouse Pavilion - City Center", 720, 680);

  ctx.fillStyle = "#0f5132";
  ctx.font = "600 28px Inter, system-ui, sans-serif";
  ctx.fillText("Download PNG Free - Or Publish Interactive Link", 720, 790);

  return c;
}

function drawFoldTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 360;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f2f6f0";
  c.getContext("2d");
  ctx.fillRect(0, 0, 1024, 360);
  ctx.strokeStyle = "#0f5132";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 976, 312);
  ctx.fillStyle = "#0c291e";
  ctx.textAlign = "center";
  ctx.font = "700 24px Inter, system-ui, sans-serif";
  ctx.fillText("1-CLICK FAMILY RSVP - MAPS - CALENDAR SYNC", 512, 165);
  ctx.fillStyle = "#475569";
  ctx.font = "500 20px Inter, system-ui, sans-serif";
  ctx.fillText("Update venue or timings anytime with zero re-sending", 512, 215);
  return c;
}

function PaperScene({
  open,
  onToggle,
  envelopeColor = "#0f3d2e",
  pocketColor = "#14532d",
}: {
  open: boolean;
  onToggle: () => void;
  envelopeColor?: string;
  pocketColor?: string;
}) {
  const group = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const card = useRef<THREE.Group>(null);
  const fold = useRef<THREE.Group>(null);
  const seal = useRef<THREE.Group>(null);
  const progress = useRef(0);
  const [texture, setTexture] = useState<THREE.CanvasTexture>();
  const [foldTexture, setFoldTexture] = useState<THREE.CanvasTexture>();
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    let disposed = false;
    let map: THREE.CanvasTexture;
    let fMap: THREE.CanvasTexture;
    document.fonts.ready.then(() => {
      if (disposed) return;
      map = new THREE.CanvasTexture(drawCardTexture());
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      fMap = new THREE.CanvasTexture(drawFoldTexture());
      fMap.colorSpace = THREE.SRGBColorSpace;
      setTexture(map);
      setFoldTexture(fMap);
      invalidate();
    });
    return () => {
      disposed = true;
      map?.dispose();
      fMap?.dispose();
    };
  }, [invalidate]);

  useEffect(() => {
    invalidate();
  }, [open, invalidate]);

  useFrame(({ pointer }, dt) => {
    const target = open ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, target, 1.85, dt);
    const p = progress.current;

    if (group.current) {
      const targetY = -0.32 - p * 0.85;
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, targetY, 2.2, dt);
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        pointer.x * 0.14 - 0.08 * (1 - p),
        5,
        dt,
      );
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        -pointer.y * 0.07 + 0.06 * (1 - p),
        5,
        dt,
      );
    }

    if (seal.current) {
      const sealVis = Math.max(0, 1 - p * 3.2);
      seal.current.scale.setScalar(0.85 + sealVis * 0.15);
      seal.current.position.z = 0.08 + (1 - sealVis) * 0.25;
      seal.current.visible = sealVis > 0.02;
    }

    if (flap.current) {
      flap.current.rotation.x = Math.min(p * 1.9, 1) * Math.PI * 0.98;
    }

    if (card.current) {
      const extract = Math.max(0, (p - 0.14) / 0.86);
      card.current.position.y = extract * 2.18;
      card.current.position.z = 0.05 + extract * 0.82;
    }

    if (fold.current) {
      const unfold = Math.max(0, (p - 0.45) / 0.55);
      fold.current.rotation.x = Math.PI * (1 - unfold);
    }

    if (
      Math.abs(target - p) > 0.001 ||
      Math.abs((group.current?.rotation.y ?? 0) - (pointer.x * 0.14 - 0.08 * (1 - p))) > 0.001
    ) {
      invalidate();
    }
  });

  return (
    <group
      ref={group}
      position={[0, -0.35, 0]}
      onClick={onToggle}
      onPointerMove={() => invalidate()}
      onPointerOut={() => invalidate()}
    >
      <mesh position={[0, 0, -0.09]}>
        <boxGeometry args={[3.64, 2.38, 0.06]} />
        <meshStandardMaterial color={envelopeColor} roughness={0.85} />
      </mesh>

      <group ref={card}>
        <mesh>
          <boxGeometry args={[3.32, 2.2, 0.035]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[3.3, 2.18]} />
          <meshBasicMaterial key={texture?.uuid ?? "loading"} map={texture} color="#ffffff" toneMapped={false} />
        </mesh>

        <group ref={fold} position={[0, -1.1, 0]}>
          <mesh position={[0, -0.44, 0]}>
            <boxGeometry args={[3.32, 0.88, 0.02]} />
            <meshStandardMaterial color="#f2f6f0" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.44, 0.016]}>
            <planeGeometry args={[3.16, 0.78]} />
            <meshBasicMaterial key={foldTexture?.uuid ?? "fold-loading"} map={foldTexture} color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
      </group>

      <mesh position={[0, 0, 0.25]}>
        <shapeGeometry args={[pocketShape]} />
        <meshStandardMaterial color={pocketColor} roughness={0.88} side={THREE.DoubleSide} />
      </mesh>

      <group ref={flap} position={[0, 1.18, 0.29]}>
        <mesh>
          <shapeGeometry args={[flapShape]} />
          <meshStandardMaterial color={envelopeColor} roughness={0.86} side={THREE.DoubleSide} />
        </mesh>
        <group ref={seal} position={[0, -1.06, 0.07]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.27, 0.075, 48]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.32} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <ringGeometry args={[0.17, 0.19, 40]} />
            <meshStandardMaterial color="#0c291e" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function Hero3D({
  open,
  onToggle,
  onFailure,
  envelopeColor = "#0f3d2e",
  pocketColor = "#14532d",
}: {
  open: boolean;
  onToggle: () => void;
  onFailure: () => void;
  envelopeColor?: string;
  pocketColor?: string;
}) {
  return (
    <div
      className="paper-canvas"
      role="img"
      aria-label="Interactive envelope and invitation card; use the open button below"
    >
      <Canvas
        camera={{ position: [0, 0.2, 6.75], fov: 38 }}
        dpr={[1, 1.75]}
        frameloop="demand"
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", onFailure, { once: true });
        }}
        fallback={<span>Use the invitation control below.</span>}
      >
        <ambientLight intensity={1.7} />
        <directionalLight position={[3, 6, 5]} intensity={2.4} />
        <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#f2f6f0" />
        <PaperScene open={open} onToggle={onToggle} envelopeColor={envelopeColor} pocketColor={pocketColor} />
      </Canvas>
    </div>
  );
}
