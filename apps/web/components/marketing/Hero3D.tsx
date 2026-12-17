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

  // Warm handmade paper base with subtle radial highlight
  const bg = ctx.createRadialGradient(720, 460, 80, 720, 480, 820);
  bg.addColorStop(0, "#fffdf9");
  bg.addColorStop(1, "#f7f0e2");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1440, 960);

  // Double gold filigree frame
  ctx.strokeStyle = "#c99a3c";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 1356, 876);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, 1324, 844);

  // Corner L-ornaments & dots
  const corners: Array<[number, number, number, number]> = [
    [76, 76, 1, 1],
    [1364, 76, -1, 1],
    [1364, 884, -1, -1],
    [76, 884, 1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 44 * dy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 44 * dx, cy);
    ctx.strokeStyle = "#b4451f";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx + 12 * dx, cy + 12 * dy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#c99a3c";
    ctx.fill();
  }

  // Top Kolam mandala motif
  ctx.save();
  ctx.translate(720, 152);
  ctx.strokeStyle = "#c99a3c";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-26, -26, 52, 52);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#5c1a20";
  ctx.fill();
  ctx.restore();

  // Eyebrow
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b5d47";
  ctx.font = "600 22px Inter, system-ui, sans-serif";
  ctx.fillText("TOGETHER WITH OUR FAMILIES", 720, 250);

  // Couple display names
  ctx.fillStyle = "#5c1a20";
  ctx.font = "400 108px Fraunces, Georgia, serif";
  ctx.fillText("Karthik & Priya", 720, 385);

  // Tamil subtitle
  const tamilFont = getComputedStyle(document.body).getPropertyValue("--font-noto-tamil") || "Noto Sans Tamil";
  ctx.fillStyle = "#2e271d";
  ctx.font = `500 44px ${tamilFont}, sans-serif`;
  ctx.fillText("கார்த்திக் & பிரியா · அன்புடன் அழைக்கிறோம்", 720, 472);

  // Ornamental divider
  ctx.strokeStyle = "#c99a3c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(520, 534);
  ctx.lineTo(685, 534);
  ctx.moveTo(755, 534);
  ctx.lineTo(920, 534);
  ctx.stroke();
  ctx.save();
  ctx.translate(720, 534);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-9, -9, 18, 18);
  ctx.restore();

  // Date & Venue
  ctx.fillStyle = "#1f1a14";
  ctx.font = "600 28px Inter, system-ui, sans-serif";
  ctx.fillText("10 FEBRUARY 2027  ·  06:30 AM MUHURTHAM", 720, 622);
  ctx.fillStyle = "#6b5d47";
  ctx.font = "400 26px Inter, system-ui, sans-serif";
  ctx.fillText("Sri Krishna Mandapam · Mylapore, Chennai", 720, 676);

  // Closing blessing
  ctx.fillStyle = "#5c1a20";
  ctx.font = "italic 34px Fraunces, Georgia, serif";
  ctx.fillText("With love, always", 720, 790);

  return c;
}

function drawFoldTexture(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 360;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f4ecdc";
  ctx.fillRect(0, 0, 1024, 360);
  ctx.strokeStyle = "#c99a3c";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 976, 312);
  ctx.fillStyle = "#5c1a20";
  ctx.textAlign = "center";
  ctx.font = "600 22px Inter, system-ui, sans-serif";
  ctx.fillText("TAP RSVP INSIDE · FAMILY & CEREMONY HEADCOUNTS", 512, 165);
  ctx.fillStyle = "#6b5d47";
  ctx.font = "400 20px Inter, system-ui, sans-serif";
  ctx.fillText("One living link for every ceremony", 512, 215);
  return c;
}

const MOTE_COORDS: Array<[number, number, number, number]> = [
  [-2.0, 1.3, 0.4, 0.032],
  [2.1, 1.1, 0.3, 0.028],
  [-1.7, 0.2, 0.7, 0.024],
  [1.85, 0.4, 0.65, 0.03],
  [-1.2, 1.9, 0.2, 0.025],
  [1.35, 1.8, 0.25, 0.028],
  [0.0, 2.2, 0.4, 0.022],
  [-2.2, -0.4, 0.2, 0.022],
  [2.2, -0.3, 0.2, 0.025],
];

function PaperScene({
  open,
  onToggle,
  envelopeColor = "#52161b",
  pocketColor = "#752028",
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
      // Shift envelope gently downward as it opens so the full greeting card stays centered in stage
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
      {/* Envelope back */}
      <mesh position={[0, 0, -0.09]}>
        <boxGeometry args={[3.64, 2.38, 0.06]} />
        <meshStandardMaterial color={envelopeColor} roughness={0.92} />
      </mesh>

      {/* Extracted Greeting Card */}
      <group ref={card}>
        <mesh>
          <boxGeometry args={[3.32, 2.2, 0.035]} />
          <meshStandardMaterial color="#fdfbf6" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[3.3, 2.18]} />
          <meshBasicMaterial key={texture?.uuid ?? "loading"} map={texture} color="#ffffff" toneMapped={false} />
        </mesh>

        {/* Bottom unfold wing */}
        <group ref={fold} position={[0, -1.1, 0]}>
          <mesh position={[0, -0.44, 0]}>
            <boxGeometry args={[3.32, 0.88, 0.02]} />
            <meshStandardMaterial color="#efe6d3" roughness={0.95} />
          </mesh>
          <mesh position={[0, -0.44, 0.016]}>
            <planeGeometry args={[3.16, 0.78]} />
            <meshBasicMaterial key={foldTexture?.uuid ?? "fold-loading"} map={foldTexture} color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Front V-Pocket */}
      <mesh position={[0, 0, 0.25]}>
        <shapeGeometry args={[pocketShape]} />
        <meshStandardMaterial color={pocketColor} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>

      {/* Hinged top flap + Wax seal */}
      <group ref={flap} position={[0, 1.18, 0.29]}>
        <mesh>
          <shapeGeometry args={[flapShape]} />
          <meshStandardMaterial color={envelopeColor} roughness={0.88} side={THREE.DoubleSide} />
        </mesh>
        <group ref={seal} position={[0, -1.06, 0.07]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.27, 0.075, 48]} />
            <meshStandardMaterial color="#c99a3c" roughness={0.34} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <ringGeometry args={[0.17, 0.19, 40]} />
            <meshStandardMaterial color="#5c1a20" />
          </mesh>
        </group>
      </group>

      {/* Subtle gold celebratory motes that bloom when opened */}
      {open &&
        MOTE_COORDS.map(([mx, my, mz, r], idx) => (
          <mesh key={idx} position={[mx, my + 0.5, mz]}>
            <sphereGeometry args={[r, 12, 12]} />
            <meshStandardMaterial color="#ddb55f" emissive="#c99a3c" emissiveIntensity={0.75} roughness={0.25} />
          </mesh>
        ))}
    </group>
  );
}

export function Hero3D({
  open,
  onToggle,
  onFailure,
  envelopeColor = "#52161b",
  pocketColor = "#752028",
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
      aria-label="Maroon envelope and bilingual invitation; use the open invitation button below"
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
        <directionalLight position={[-4, -2, 3]} intensity={0.6} color="#ffeed6" />
        <PaperScene open={open} onToggle={onToggle} envelopeColor={envelopeColor} pocketColor={pocketColor} />
      </Canvas>
    </div>
  );
}
