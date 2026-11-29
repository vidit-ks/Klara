import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Download,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/format';
import { EyewearFrameSvg } from '../components/brand/EyewearFrameSvg';
import { computeEyewearTransform, getFaceLandmarker } from '../lib/faceLandmarker';

export function VirtualTryOnPage() {
  const [searchParams] = useSearchParams();
  const { addToCart } = useStore();

  const initialProductSlug = searchParams.get('product');
  const initialVariantParam = searchParams.get('variant');

  const [selectedProduct, setSelectedProduct] = useState(
    () => PRODUCTS.find((p) => p.slug === initialProductSlug) || PRODUCTS[0]
  );
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(() => {
    const prod = PRODUCTS.find((p) => p.slug === initialProductSlug) || PRODUCTS[0];
    if (initialVariantParam) {
      const idx = prod.variants.findIndex((v) => v.name === initialVariantParam);
      return idx >= 0 ? idx : 0;
    }
    return 0;
  });

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [mode, setMode] = useState('idle'); // idle | loading | camera | portrait | error
  const [errorMessage, setErrorMessage] = useState('');
  const [faceDetected, setFaceDetected] = useState(false);
  const [scaleAdjust, setScaleAdjust] = useState(1.0);
  const [verticalAdjust, setVerticalAdjust] = useState(0);
  const [transform, setTransform] = useState(null);
  const [snapshotUrl, setSnapshotUrl] = useState(null);

  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const portraitRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const smoothRef = useRef(null);

  const activeVariant =
    selectedProduct.variants[selectedVariantIdx] || selectedProduct.variants[0];

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSelectedVariantIdx(0);
  };

  const smoothTransform = (next) => {
    if (!next) return null;
    if (!smoothRef.current) {
      smoothRef.current = next;
      return next;
    }
    const alpha = 0.42;
    const prev = smoothRef.current;
    const blended = {
      centerX: prev.centerX + (next.centerX - prev.centerX) * alpha,
      centerY: prev.centerY + (next.centerY - prev.centerY) * alpha,
      frameWidth: prev.frameWidth + (next.frameWidth - prev.frameWidth) * alpha,
      frameHeight: prev.frameHeight + (next.frameHeight - prev.frameHeight) * alpha,
      angleDeg: prev.angleDeg + (next.angleDeg - prev.angleDeg) * alpha,
    };
    smoothRef.current = blended;
    return blended;
  };

  const startLiveCamera = async () => {
    stopCamera();
    smoothRef.current = null;
    setErrorMessage('');
    setMode('loading');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMode('error');
      setErrorMessage(
        'Camera access is not supported in this browser or context. Try Studio Portrait Mode below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;

      const landmarker = await getFaceLandmarker('VIDEO');
      setMode('camera');

      // Wait one tick so video element mounts cleanly
      requestAnimationFrame(() => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.onloadedmetadata = () => {
          video.play().catch(() => {});
          const tick = () => {
            if (!videoRef.current || !stageRef.current) return;
            const v = videoRef.current;
            if (v.readyState >= 2 && v.currentTime !== lastVideoTimeRef.current) {
              lastVideoTimeRef.current = v.currentTime;
              const nowMs = performance.now();
              const res = landmarker.detectForVideo(v, nowMs);
              const box = stageRef.current.getBoundingClientRect();
              if (res.faceLandmarks && res.faceLandmarks.length > 0) {
                const raw = computeEyewearTransform(
                  res.faceLandmarks[0],
                  v.videoWidth || 640,
                  v.videoHeight || 480,
                  box.width,
                  box.height,
                  true
                );
                setFaceDetected(true);
                setTransform(smoothTransform(raw));
              } else {
                setFaceDetected(false);
              }
            }
            rafRef.current = requestAnimationFrame(tick);
          };
          rafRef.current = requestAnimationFrame(tick);
        };
      });
    } catch (err) {
      stopCamera();
      setMode('error');
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setErrorMessage(
          'Camera permission was declined. Enable camera access in your browser bar or test with Studio Portrait Mode.'
        );
      } else {
        setErrorMessage(
          'Unable to initialize live camera on this device. You can still preview every frame in Studio Portrait Mode.'
        );
      }
    }
  };

  const activateStudioPortrait = async () => {
    stopCamera();
    smoothRef.current = null;
    setErrorMessage('');
    setMode('portrait');

    const runOnPortrait = async () => {
      const img = portraitRef.current;
      const box = stageRef.current?.getBoundingClientRect();
      if (!img || !box || !img.complete) return;

      try {
        const landmarker = await getFaceLandmarker('IMAGE');
        const res = landmarker.detect(img);
        if (res.faceLandmarks && res.faceLandmarks.length > 0) {
          const raw = computeEyewearTransform(
            res.faceLandmarks[0],
            img.naturalWidth,
            img.naturalHeight,
            box.width,
            box.height,
            false
          );
          setFaceDetected(true);
          setTransform(raw);
          return;
        }
      } catch {
        // Fallback calibrated portrait alignment if WASM/network is offline
      }

      // Calibrated fallback for our studio portrait
      setFaceDetected(true);
      setTransform({
        centerX: box.width * 0.5,
        centerY: box.height * 0.365,
        frameWidth: box.width * 0.38,
        frameHeight: box.width * 0.38 * (140 / 300),
        angleDeg: 0,
      });
    };

    setTimeout(runOnPortrait, 120);
  };

  // Recompute studio portrait alignment on window resize
  useEffect(() => {
    if (mode !== 'portrait') return;
    const onResize = () => activateStudioPortrait();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [mode]);

  const capturePreview = () => {
    const stage = stageRef.current;
    if (!stage || !transform) return;

    const canvas = document.createElement('canvas');
    const w = 960;
    const h = 1100;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const box = stage.getBoundingClientRect();
    const scaleX = w / box.width;
    const scaleY = h / box.height;

    const drawSource = (el, isMirrored) => {
      const srcW = el.videoWidth || el.naturalWidth || w;
      const srcH = el.videoHeight || el.naturalHeight || h;
      const cov = Math.max(w / srcW, h / srcH);
      const dw = srcW * cov;
      const dh = srcH * cov;
      const ox = (w - dw) / 2;
      const oy = (h - dh) / 2;
      ctx.save();
      if (isMirrored) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(el, ox, oy, dw, dh);
      ctx.restore();
    };

    if (mode === 'camera' && videoRef.current) {
      drawSource(videoRef.current, true);
    } else if (mode === 'portrait' && portraitRef.current) {
      drawSource(portraitRef.current, false);
    } else {
      return;
    }

    // Serialize current SVG frame onto canvas
    const svgEl = stage.querySelector('svg[data-vto-frame="true"]');
    if (svgEl) {
      const serialized = new XMLSerializer().serializeToString(svgEl);
      const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const fw = transform.frameWidth * scaleAdjust * scaleX;
        const fh = transform.frameHeight * scaleAdjust * scaleY;
        const cx = transform.centerX * scaleX;
        const cy = (transform.centerY + verticalAdjust) * scaleY;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((transform.angleDeg * Math.PI) / 180);
        ctx.drawImage(img, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();

        // Editorial watermark bar
        ctx.fillStyle = 'rgba(23, 23, 23, 0.85)';
        ctx.fillRect(0, h - 76, w, 76);
        ctx.fillStyle = '#F5F1E9';
        ctx.font = '500 22px Georgia, serif';
        ctx.fillText(`KLARA  ·  ${selectedProduct.name} (${activeVariant.name})`, 36, h - 32);
        ctx.fillStyle = '#B69A72';
        ctx.font = '400 15px sans-serif';
        ctx.fillText('VIRTUAL FITTING PREVIEW', w - 240, h - 32);

        URL.revokeObjectURL(url);
        setSnapshotUrl(canvas.toDataURL('image/png'));
      };
      img.src = url;
    }
  };

  const filteredFrames = PRODUCTS.filter(
    (p) => categoryFilter === 'All' || p.category === categoryFilter
  );

  return (
    <div className="bg-[#F5F1E9] min-h-screen">
      {/* Header */}
      <section className="border-b border-[#111111]/15 bg-[#E6DFD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6E5432] mb-2">
              MediaPipe 468-Landmark Tracking
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">
              Virtual Try-On Studio
            </h1>
            <p className="text-sm text-[#3E3A35] mt-2 max-w-xl">
              Try every KLARA silhouette live in your browser. Facial tracking runs strictly
              on-device — no camera stream ever leaves your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={startLiveCamera}
              className="px-5 py-3 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.18em] hover:bg-[#2a2a2a] transition-colors inline-flex items-center gap-2"
            >
              <Camera className="w-3.5 h-3.5 text-[#D4B88C]" />
              {mode === 'camera' ? 'Restart Camera' : 'Enable Camera'}
            </button>
            <button
              type="button"
              onClick={activateStudioPortrait}
              className="px-5 py-3 bg-[#FFFFFF] border border-[#111111]/35 text-[#111111] text-xs font-medium uppercase tracking-[0.18em] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors inline-flex items-center gap-2"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#6E5432]" /> Studio Portrait Mode
            </button>
          </div>
        </div>
      </section>

      {/* Main Studio Workspace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Mirror Stage */}
          <div className="lg:col-span-7 space-y-4">
            <div
              ref={stageRef}
              className="relative aspect-[4/4.6] max-h-[640px] w-full bg-[#171717] border border-[#171717]/15 overflow-hidden flex items-center justify-center"
            >
              {/* Idle State */}
              {mode === 'idle' && (
                <div className="relative w-full h-full flex flex-col items-center justify-center text-center p-6 sm:p-10 text-[#F5F1E9]">
                  <img
                    src="/images/editorial/editorial-tryon.jpg"
                    alt="KLARA Virtual Try-On preview"
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                  />
                  <div className="relative z-10 max-w-md space-y-5 bg-[#171717]/80 backdrop-blur-md p-6 sm:p-8 border border-white/15">
                    <Sparkles className="w-7 h-7 text-[#B69A72] mx-auto" strokeWidth={1.5} />
                    <h2 className="font-serif text-3xl">Ready for Your Fitting</h2>
                    <p className="text-xs sm:text-sm text-[#D9D3C8] leading-relaxed">
                      Allow camera access for real-time facial landmark alignment, or preview
                      immediately on our studio model portrait.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <button
                        type="button"
                        onClick={startLiveCamera}
                        className="flex-1 py-3 px-4 bg-[#B69A72] text-[#171717] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#c8ae87] transition-colors"
                      >
                        Start Live Camera
                      </button>
                      <button
                        type="button"
                        onClick={activateStudioPortrait}
                        className="flex-1 py-3 px-4 border border-white/30 text-[#F5F1E9] text-xs uppercase tracking-[0.18em] hover:bg-white/10 transition-colors"
                      >
                        Studio Portrait
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {mode === 'loading' && (
                <div className="text-center text-[#F5F1E9] space-y-3 p-6">
                  <RefreshCw className="w-7 h-7 text-[#B69A72] animate-spin mx-auto" />
                  <p className="font-serif text-2xl">Initializing Facial Landmarks...</p>
                  <p className="text-xs text-[#D9D3C8]">
                    Please approve camera permissions if prompted by your browser.
                  </p>
                </div>
              )}

              {/* Error / Permission Denied State */}
              {mode === 'error' && (
                <div className="max-w-md mx-auto p-6 sm:p-8 bg-[#242424] border border-white/15 text-center text-[#F5F1E9] space-y-4">
                  <AlertCircle className="w-8 h-8 text-[#B69A72] mx-auto" />
                  <h2 className="font-serif text-2xl">Camera Unavailable</h2>
                  <p className="text-xs sm:text-sm text-[#D9D3C8] leading-relaxed">
                    {errorMessage}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={startLiveCamera}
                      className="flex-1 py-2.5 px-4 border border-white/25 text-xs uppercase tracking-[0.16em]"
                    >
                      Retry Camera
                    </button>
                    <button
                      type="button"
                      onClick={activateStudioPortrait}
                      className="flex-1 py-2.5 px-4 bg-[#B69A72] text-[#171717] text-xs uppercase tracking-[0.16em] font-medium"
                    >
                      Use Studio Portrait
                    </button>
                  </div>
                </div>
              )}

              {/* Live Camera Video */}
              {mode === 'camera' && (
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className="w-full h-full object-cover -scale-x-100"
                />
              )}

              {/* Studio Portrait Fallback */}
              {mode === 'portrait' && (
                <img
                  ref={portraitRef}
                  src="/images/editorial/editorial-faceshape.jpg"
                  alt="KLARA Studio Fitting Portrait"
                  onLoad={activateStudioPortrait}
                  className="w-full h-full object-cover object-top"
                />
              )}

              {/* Dynamically Tracked SVG Eyewear Overlay */}
              {(mode === 'camera' || mode === 'portrait') && transform && (
                <div
                  className="pointer-events-none absolute top-0 left-0 will-change-transform"
                  style={{
                    width: `${transform.frameWidth * scaleAdjust}px`,
                    height: `${transform.frameHeight * scaleAdjust}px`,
                    transform: `translate3d(${
                      transform.centerX - (transform.frameWidth * scaleAdjust) / 2
                    }px, ${
                      transform.centerY +
                      verticalAdjust -
                      (transform.frameHeight * scaleAdjust) / 2
                    }px, 0) rotate(${transform.angleDeg}deg)`,
                    transformOrigin: 'center center',
                  }}
                >
                  <EyewearFrameSvg
                    data-vto-frame="true"
                    shape={selectedProduct.shape}
                    frameColor={activeVariant.frameColor}
                    lensColor={activeVariant.lensColor}
                    lensOpacity={activeVariant.lensOpacity}
                    isOptical={selectedProduct.category === 'Optical'}
                    className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.28)]"
                  />
                </div>
              )}

              {/* Status Pill */}
              {(mode === 'camera' || mode === 'portrait') && (
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                  <span className="px-3 py-1.5 bg-[#111111]/90 backdrop-blur-xs text-[#FFFFFF] text-[10px] font-medium uppercase tracking-[0.18em] border border-white/25">
                    {mode === 'portrait'
                      ? 'Studio Portrait Fitting'
                      : faceDetected
                      ? 'Face Tracked · Active'
                      : 'Center Your Face'}
                  </span>
                  <span className="px-3 py-1.5 bg-[#FFFFFF]/95 border border-[#111111]/20 text-[#111111] text-[10px] font-semibold uppercase tracking-[0.16em]">
                    {selectedProduct.name}
                  </span>
                </div>
              )}

              {/* Bottom Capture Button */}
              {(mode === 'camera' || mode === 'portrait') && transform && (
                <button
                  type="button"
                  onClick={capturePreview}
                  className="absolute bottom-4 right-4 px-4 py-2.5 bg-[#FFFFFF] border border-[#111111]/30 text-[#111111] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#111111] hover:text-[#F5F1E9] transition-colors flex items-center gap-2 shadow-lg"
                >
                  <Camera className="w-3.5 h-3.5" /> Capture Preview
                </button>
              )}
            </div>

            {/* Fine-Tune Bridge & Scale Controls */}
            {(mode === 'camera' || mode === 'portrait') && (
              <div className="bg-[#FFFFFF] border border-[#171717]/10 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1.5 block">
                  <span className="flex justify-between text-[#5A554E] uppercase tracking-[0.14em]">
                    <span className="inline-flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3 h-3 text-[#B69A72]" /> Frame Scale
                    </span>
                    <span className="font-mono text-[#171717]">{Math.round(scaleAdjust * 100)}%</span>
                  </span>
                  <input
                    type="range"
                    min="0.82"
                    max="1.22"
                    step="0.02"
                    value={scaleAdjust}
                    onChange={(e) => setScaleAdjust(Number(e.target.value))}
                    className="w-full accent-[#B69A72]"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="flex justify-between text-[#5A554E] uppercase tracking-[0.14em]">
                    <span>Bridge Height</span>
                    <span className="font-mono text-[#171717]">
                      {verticalAdjust > 0 ? `+${verticalAdjust}` : verticalAdjust} px
                    </span>
                  </span>
                  <input
                    type="range"
                    min="-18"
                    max="18"
                    step="1"
                    value={verticalAdjust}
                    onChange={(e) => setVerticalAdjust(Number(e.target.value))}
                    className="w-full accent-[#B69A72]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Right: Live Frame & Colour Selector */}
          <div className="lg:col-span-5 space-y-6">
            {/* Active Selected Frame Card */}
            <div className="bg-[#FFFFFF] border border-[#111111]/15 p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#111111]/12 pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6E5432]">
                    Currently Trying · {selectedProduct.shape}
                  </p>
                  <h2 className="font-serif text-3xl text-[#111111] mt-0.5">
                    {selectedProduct.name}
                  </h2>
                  <p className="text-xs text-[#3E3A35]">{selectedProduct.subtitle}</p>
                </div>
                <span className="text-base font-semibold text-[#111111] tabular-nums">
                  {formatINR(selectedProduct.price)}
                </span>
              </div>

              {/* Variant Swatches */}
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.16em] text-[#3E3A35]">
                  Finish: <strong className="text-[#111111]">{activeVariant.name}</strong>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {selectedProduct.variants.map((variant, idx) => (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 border text-xs transition-colors ${
                        idx === selectedVariantIdx
                          ? 'border-[#111111] bg-[#F5F1E9] text-[#111111] font-semibold'
                          : 'border-[#111111]/25 text-[#3E3A35] hover:border-[#111111] hover:text-[#111111]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#111111]/30"
                        style={{ backgroundColor: variant.swatch }}
                      />
                      {variant.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => addToCart(selectedProduct, activeVariant.name, 1, true)}
                  className="py-3 px-4 bg-[#111111] text-[#F5F1E9] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#2a2a2a] transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                </button>
                <Link
                  to={`/product/${selectedProduct.slug}`}
                  className="py-3 px-4 bg-[#FFFFFF] border border-[#111111]/35 text-[#111111] text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#111111] hover:text-[#F5F1E9] transition-colors text-center"
                >
                  View Details
                </Link>
              </div>
            </div>

            {/* Frame Switcher Grid */}
            <div className="bg-[#FFFFFF] border border-[#171717]/10 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs uppercase tracking-[0.2em] text-[#171717] font-medium">
                  Switch Silhouette ({filteredFrames.length})
                </h3>
                <div className="flex gap-1">
                  {['All', 'Sunglasses', 'Optical'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                        categoryFilter === cat
                          ? 'bg-[#171717] text-[#F5F1E9]'
                          : 'text-[#5A554E] hover:text-[#171717]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredFrames.map((prod) => {
                  const active = prod.id === selectedProduct.id;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleSelectProduct(prod)}
                      className={`text-left p-2.5 border transition-colors flex flex-col gap-2 ${
                        active
                          ? 'border-[#171717] bg-[#F5F1E9]'
                          : 'border-[#171717]/10 hover:border-[#B69A72]'
                      }`}
                    >
                      <div className="aspect-[4/3] bg-[#EBE5D9] overflow-hidden">
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-serif text-base text-[#171717] leading-tight">
                          {prod.name}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#5A554E]">
                          {prod.shape}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Captured Snapshot Modal */}
      {snapshotUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171717]/65 backdrop-blur-xs">
          <div className="bg-[#F5F1E9] border border-[#171717]/15 max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#171717]">Fitting Preview</h3>
              <button
                type="button"
                onClick={() => setSnapshotUrl(null)}
                className="p-1 text-[#171717]"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={snapshotUrl}
              alt="KLARA Virtual Try-On snapshot"
              className="w-full border border-[#171717]/10"
            />
            <div className="flex gap-3">
              <a
                href={snapshotUrl}
                download={`klara-${selectedProduct.slug}-fitting.png`}
                className="flex-1 py-3 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2"
              >
                <Download className="w-3.5 h-3.5" /> Save Image
              </a>
              <button
                type="button"
                onClick={() => {
                  setSnapshotUrl(null);
                  addToCart(selectedProduct, activeVariant.name, 1, true);
                }}
                className="flex-1 py-3 border border-[#171717] text-[#171717] text-xs uppercase tracking-[0.18em]"
              >
                Add Frame to Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
