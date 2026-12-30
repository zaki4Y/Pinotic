import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight, Layers, Shirt, RotateCw } from 'lucide-react';
import { Product, PRODUCTS } from '../data/products';

interface Showcase3DProps {
  onQuickView: (product: Product) => void;
  onSelectPacks: () => void;
}

const GARMENT_LOOKS = [
  {
    id: 'pinotic-capuche-noir-480',
    label: 'Noir Profond',
    hex: '#141414',
    product: PRODUCTS[0],
  },
  {
    id: 'pinotic-capuche-gris',
    label: 'Gris Chiné',
    hex: '#9A9A95',
    product: PRODUCTS[1],
  },
  {
    id: 'pinotic-capuche-vert',
    label: 'Vert Bouteille',
    hex: '#223B2F',
    product: PRODUCTS[2],
  },
  {
    id: 'pinotic-sweat-ecru',
    label: 'Écru Naturel',
    hex: '#E8E4DA',
    product: PRODUCTS[4],
  },
  {
    id: 'pinotic-veste-polaire',
    label: 'Sherpa Charcoal',
    hex: '#3A3D36',
    product: PRODUCTS[3],
  },
];

export function Showcase3D({ onQuickView, onSelectPacks }: Showcase3DProps) {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const spinBoost = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const activeLook = GARMENT_LOOKS[activeIndex];

  // 3D Tilt Stage values for the active garment spec card
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 26 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), springConfig);

  // Refs to update Three.js texture without recreating scene
  const textureMapRef = useRef<Record<string, THREE.Texture>>({});
  const frontMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const backMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.15, 5.4);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe4e4df, 0.9);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    // Preload garment textures
    const loader = new THREE.TextureLoader();
    GARMENT_LOOKS.forEach((look) => {
      const tex = loader.load(look.product.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      textureMapRef.current[look.id] = tex;
    });

    // 3D Floating Garment Lookbook Slab (3:4 apparel proportion)
    const garmentGroup = new THREE.Group();
    scene.add(garmentGroup);

    const slabGeo = new THREE.BoxGeometry(2.15, 2.85, 0.08);
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x222220,
      metalness: 0.4,
      roughness: 0.4,
    });
    const initialTex = textureMapRef.current[GARMENT_LOOKS[0].id];
    const frontMat = new THREE.MeshStandardMaterial({
      map: initialTex,
      roughness: 0.45,
      metalness: 0.05,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: initialTex,
      roughness: 0.45,
      metalness: 0.05,
    });
    frontMatRef.current = frontMat;
    backMatRef.current = backMat;

    const slabMesh = new THREE.Mesh(slabGeo, [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      frontMat,
      backMat,
    ]);
    garmentGroup.add(slabMesh);

    // Subtle metallic apparel frame around the garment card
    const frameGeo = new THREE.EdgesGeometry(slabGeo);
    const frameMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.25,
    });
    const frameLine = new THREE.LineSegments(frameGeo, frameMat);
    garmentGroup.add(frameLine);

    // 480 GSM Woven Textile Wave Mesh beneath the garment
    const waveGeo = new THREE.PlaneGeometry(7.5, 4.5, 36, 22);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI * 0.42;
    waveMesh.position.y = -1.75;
    scene.add(waveMesh);

    const wavePos = waveGeo.attributes.position as THREE.BufferAttribute;
    const baseZ = new Float32Array(wavePos.count);
    for (let i = 0; i < wavePos.count; i++) {
      baseZ[i] = wavePos.getZ(i);
    }

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(host);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!prefersReduced) {
        // Gentle float + cursor-driven 3D garment inspection + spin boost on colorway switch
        spinBoost.current *= 0.92;
        const targetRotY =
          pointerTarget.current.x * 0.85 + Math.sin(t * 0.55) * 0.16 + spinBoost.current;
        const targetRotX =
          pointerTarget.current.y * 0.4 + Math.cos(t * 0.45) * 0.04;

        garmentGroup.rotation.y += (targetRotY - garmentGroup.rotation.y) * 0.07;
        garmentGroup.rotation.x += (targetRotX - garmentGroup.rotation.x) * 0.07;
        garmentGroup.position.y = Math.sin(t * 1.1) * 0.07;

        // Heavy cotton fabric wave ripple
        for (let i = 0; i < wavePos.count; i++) {
          const x = wavePos.getX(i);
          const y = wavePos.getY(i);
          const z =
            baseZ[i] +
            Math.sin(x * 0.9 + t * 1.2) * 0.14 +
            Math.cos(y * 1.1 + t * 0.9) * 0.1;
          wavePos.setZ(i, z);
        }
        wavePos.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      slabGeo.dispose();
      edgeMat.dispose();
      frontMat.dispose();
      backMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      Object.values(textureMapRef.current).forEach((tex) => tex.dispose());
      textureMapRef.current = {};
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap 3D garment texture & trigger a smooth 180°/360° flip when colorway changes
  const handleSelectLook = (idx: number) => {
    setActiveIndex(idx);
    const look = GARMENT_LOOKS[idx];
    const tex = textureMapRef.current[look.id];
    if (tex && frontMatRef.current && backMatRef.current) {
      frontMatRef.current.map = tex;
      backMatRef.current.map = tex;
      frontMatRef.current.needsUpdate = true;
      backMatRef.current.needsUpdate = true;
    }
    spinBoost.current += Math.PI * 2;
  };

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerTarget.current = { x: nx, y: ny };
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleStageLeave = () => {
    pointerTarget.current = { x: 0, y: 0 };
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      onPointerMove={handleStageMove}
      onPointerLeave={handleStageLeave}
      className="relative overflow-hidden border-b border-[#E5E3DC] bg-[#0E0E0D] text-[#FAF9F6] py-14 sm:py-20"
    >
      {/* Studio light backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_45%,rgba(255,255,255,0.08),transparent_58%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Apparel Fit Studio Copy + Colorway Switcher + 3D Card */}
        <div className="lg:col-span-6 space-y-6 z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#B8A88A]">
            <Shirt className="w-3.5 h-3.5" />
            Atelier Coupe 3D • Molleton 480 GSM
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] leading-[1.06]">
            Explorez Nos Coupes{' '}
            <span className="font-serif-editorial italic font-normal text-white/65">
              en 3D.
            </span>
          </h2>

          <p className="max-w-lg text-xs sm:text-sm text-white/70 leading-relaxed">
            Changez de coloris en direct et inspectez la coupe oversize de nos
            capuches, sweats et vestes polaires. Un tombé structuré pensé au
            Maroc pour ne jamais se déformer.
          </p>

          {/* Interactive Garment Colorway Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-white/60">
              <span>Pièce sélectionnée :</span>
              <span className="text-white font-semibold">{activeLook.label}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {GARMENT_LOOKS.map((look, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => handleSelectLook(idx)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#141414] border-white'
                        : 'bg-white/5 text-white/80 border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: look.hex }}
                    />
                    <span>{look.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Perspective Active Garment Card */}
          <div style={{ perspective: 1000 }} className="pt-1 max-w-md">
            <motion.div
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              role="button"
              tabIndex={0}
              aria-label={`Aperçu rapide ${activeLook.product.name}`}
              onClick={() => onQuickView(activeLook.product)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onQuickView(activeLook.product);
                }
              }}
              className="group cursor-pointer rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md p-3.5 flex items-center gap-4 hover:border-white/30 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <img
                src={activeLook.product.image}
                alt={activeLook.product.name}
                loading="lazy"
                decoding="async"
                style={{ transform: 'translateZ(24px)' }}
                className="h-20 w-16 rounded-xl object-cover bg-[#F2F2EF] shrink-0"
              />
              <div
                style={{ transform: 'translateZ(18px)' }}
                className="flex-1 min-w-0"
              >
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/60">
                  <Layers className="w-3 h-3" />
                  <span>{activeLook.product.gsm}</span>
                  <span>•</span>
                  <span>{activeLook.product.fit}</span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-white truncate">
                  {activeLook.product.name}
                </h3>
                <p className="text-xs text-white/70 mt-0.5">
                  {activeLook.product.price} DH — Paiement à la livraison
                </p>
              </div>
              <div
                style={{ transform: 'translateZ(28px)' }}
                className="h-9 w-9 rounded-full bg-white text-[#141414] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform"
              >
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </motion.div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
              type="button"
              onClick={() => onQuickView(activeLook.product)}
              className="rounded-full bg-[#FAF9F6] text-[#0E0E0D] px-5 py-2.5 text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
            >
              Choisir ma taille ({activeLook.product.price} DH)
            </button>
            <button
              type="button"
              onClick={onSelectPacks}
              className="rounded-full border border-white/25 text-white px-5 py-2.5 text-xs font-semibold hover:border-white transition-colors cursor-pointer"
            >
              Voir les Packs (450 DH)
            </button>
          </div>
        </div>

        {/* Right: Live WebGL 3D Garment & Textile Stage */}
        <div className="lg:col-span-6 relative">
          <div className="relative h-[340px] sm:h-[420px] lg:h-[460px] w-full rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent overflow-hidden">
            {webglReady ? (
              <div ref={canvasHostRef} className="h-full w-full" />
            ) : (
              <img
                src={activeLook.product.image}
                alt={activeLook.product.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain p-6"
              />
            )}

            <button
              type="button"
              onClick={() => {
                spinBoost.current += Math.PI * 2;
              }}
              aria-label="Faire pivoter le vêtement de 360 degrés"
              className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-white/85 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
              360°
            </button>

            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/50">
              <span>{activeLook.product.name}</span>
              <span>Bougez le curseur • 480 GSM</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
