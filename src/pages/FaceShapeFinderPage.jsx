import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Camera,
  Info,
  RefreshCw,
  ScanFace,
  Sparkles,
  Upload,
} from 'lucide-react';
import { FACE_SHAPES } from '../data/faceShapes';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/product/ProductCard';
import { classifyFaceShape, getFaceLandmarker } from '../lib/faceLandmarker';

export function FaceShapeFinderPage() {
  const [searchParams] = useSearchParams();
  const initialShape = searchParams.get('shape');

  const [manualShape, setManualShape] = useState(null);
  const selectedShape =
    manualShape || (initialShape && FACE_SHAPES[initialShape] ? initialShape : 'Oval');
  const setSelectedShape = (s) => setManualShape(s);
  const [analysisMetrics, setAnalysisMetrics] = useState(null);
  const [previewSrc, setPreviewSrc] = useState('/images/editorial/editorial-faceshape.jpg');
  const [status, setStatus] = useState('ready'); // ready | analyzing | camera | error
  const [statusMessage, setStatusMessage] = useState('');

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const analyzeImageElement = async (imgEl) => {
    setStatus('analyzing');
    setStatusMessage('Mapping forehead, cheekbone, and jawline landmarks...');
    try {
      const landmarker = await getFaceLandmarker('IMAGE');
      const res = landmarker.detect(imgEl);
      if (res.faceLandmarks && res.faceLandmarks.length > 0) {
        const result = classifyFaceShape(res.faceLandmarks[0]);
        if (result) {
          setSelectedShape(result.shape);
          setAnalysisMetrics(result.metrics);
          setStatus('ready');
          setStatusMessage(
            `Estimated silhouette affinity: ${result.shape} (L/W ratio ${result.metrics.lengthRatio}).`
          );
          return;
        }
      }
      setStatus('error');
      setStatusMessage(
        'No clear front-facing portrait detected. Please use a centered, well-lit photograph or pick your shape manually.'
      );
    } catch {
      setStatus('error');
      setStatusMessage(
        'Facial landmark engine could not run offline on this photo. Select any face shape profile below to explore curated frames.'
      );
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPreviewSrc(dataUrl);
      const img = new Image();
      img.onload = () => analyzeImageElement(img);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const startCameraCapture = async () => {
    stopCamera();
    setStatusMessage('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setStatusMessage('Camera is unavailable in this browser. Upload a portrait photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setStatus('camera');
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setStatus('error');
      setStatusMessage(
        'Camera permission was declined. You can upload a portrait photograph or choose your face shape manually.'
      );
    }
  };

  const captureAndAnalyzeCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    setPreviewSrc(dataUrl);
    const img = new Image();
    img.onload = () => analyzeImageElement(img);
    img.src = dataUrl;
  };

  const runOnStudioSample = () => {
    stopCamera();
    setPreviewSrc('/images/editorial/editorial-faceshape.jpg');
    const img = new Image();
    img.onload = () => analyzeImageElement(img);
    img.src = '/images/editorial/editorial-faceshape.jpg';
  };

  const shapeProfile = FACE_SHAPES[selectedShape] || FACE_SHAPES.Oval;

  const recommendedProducts = useMemo(() => {
    return PRODUCTS.filter(
      (p) =>
        p.faceShapes.includes(selectedShape) ||
        shapeProfile.recommendedShapes.includes(p.shape)
    ).slice(0, 6);
  }, [selectedShape, shapeProfile]);

  return (
    <div className="bg-[#F5F1E9] min-h-screen">
      {/* Header */}
      <section className="border-b border-[#111111]/15 bg-[#E6DFD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6E5432] mb-2">
            KLARA Optical Styling Intelligence
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#111111]">
            Face Shape Finder
          </h1>
          <p className="text-sm text-[#3E3A35] mt-2 max-w-2xl">
            Discover which KLARA frame proportions create visual equilibrium with your bone
            structure. Upload a portrait, capture via camera, or explore each silhouette profile.
          </p>
        </div>
      </section>

      {/* Main Analyzer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Portrait / Camera Frame */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-[4/4.6] bg-[#EBE5D9] border border-[#171717]/15 overflow-hidden flex items-center justify-center">
              {status === 'camera' ? (
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <img
                  src={previewSrc}
                  alt="Portrait for face proportion analysis"
                  className="w-full h-full object-cover object-top"
                />
              )}

              {/* Subtle geometric proportion frame overlay */}
              <div className="absolute inset-5 border border-[#111111]/25 pointer-events-none">
                <span className="absolute top-3 left-3 px-3 py-1 bg-[#111111]/92 text-[#F5F1E9] text-[10px] font-medium uppercase tracking-[0.18em]">
                  {status === 'analyzing' ? 'Analyzing...' : `${selectedShape} Profile`}
                </span>
              </div>

              {status === 'analyzing' && (
                <div className="absolute inset-0 bg-[#171717]/45 backdrop-blur-xs flex items-center justify-center text-[#F5F1E9]">
                  <div className="text-center space-y-2">
                    <RefreshCw className="w-6 h-6 text-[#B69A72] animate-spin mx-auto" />
                    <p className="text-xs uppercase tracking-[0.2em]">Measuring Landmarks</p>
                  </div>
                </div>
              )}

              {status === 'camera' && (
                <button
                  type="button"
                  onClick={captureAndAnalyzeCamera}
                  className="absolute bottom-5 left-1/2 -translate-x-1/2 px-6 py-3 bg-[#171717] text-[#F5F1E9] text-xs uppercase tracking-[0.18em] hover:bg-[#B69A72] hover:text-[#171717] transition-colors shadow-xl"
                >
                  Capture & Analyze
                </button>
              )}
            </div>

            {/* Action Triggers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-3 px-4 bg-[#111111] text-[#F5F1E9] text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#2a2a2a] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-3.5 h-3.5 text-[#D4B88C]" /> Upload Photo
              </button>
              <button
                type="button"
                onClick={startCameraCapture}
                className="py-3 px-4 bg-[#FFFFFF] border border-[#111111]/35 text-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Camera className="w-3.5 h-3.5 text-[#6E5432]" /> Use Camera
              </button>
              <button
                type="button"
                onClick={runOnStudioSample}
                className="py-3 px-4 bg-[#FFFFFF] border border-[#111111]/35 text-[#111111] text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#111111] hover:text-[#F5F1E9] hover:border-[#111111] transition-colors inline-flex items-center justify-center gap-2"
              >
                <ScanFace className="w-3.5 h-3.5 text-[#6E5432]" /> Sample Study
              </button>
            </div>

            {statusMessage && (
              <p className="text-xs text-[#5A554E] bg-[#FFFFFF] border border-[#171717]/10 px-4 py-3">
                {statusMessage}
              </p>
            )}
          </div>

          {/* Right: Shape Category Tabs & Styling Guidance */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#FFFFFF] border border-[#111111]/15 p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E5432]">
                  Select or Verify Face Shape
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(FACE_SHAPES).map((shapeKey) => (
                    <button
                      key={shapeKey}
                      type="button"
                      onClick={() => setSelectedShape(shapeKey)}
                      className={`px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] border transition-colors ${
                        selectedShape === shapeKey
                          ? 'bg-[#111111] text-[#F5F1E9] border-[#111111]'
                          : 'bg-[#F5F1E9] text-[#111111] border-[#111111]/25 hover:border-[#111111]'
                      }`}
                    >
                      {shapeKey}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#111111]/12 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-serif text-3xl sm:text-4xl text-[#111111]">
                    {shapeProfile.name} Face Architecture
                  </h2>
                  <span className="text-xs font-mono font-medium text-[#6E5432]">
                    {shapeProfile.idealRatio}
                  </span>
                </div>

                <p className="text-sm text-[#3E3A35] leading-relaxed">{shapeProfile.summary}</p>

                <div className="p-4 bg-[#F5F1E9] border-l-2 border-[#6E5432] space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E5432] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Styling Guidance
                  </p>
                  <p className="text-sm text-[#111111] leading-relaxed">
                    {shapeProfile.stylingRule}
                  </p>
                </div>

                {analysisMetrics && (
                  <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="p-3 bg-[#F5F1E9]">
                      <p className="font-mono text-base text-[#171717]">
                        {analysisMetrics.lengthRatio}
                      </p>
                      <p className="text-[#5A554E]">Length / Cheek</p>
                    </div>
                    <div className="p-3 bg-[#F5F1E9]">
                      <p className="font-mono text-base text-[#171717]">
                        {analysisMetrics.foreheadRatio}
                      </p>
                      <p className="text-[#5A554E]">Forehead / Cheek</p>
                    </div>
                    <div className="p-3 bg-[#F5F1E9]">
                      <p className="font-mono text-base text-[#171717]">
                        {analysisMetrics.jawRatio}
                      </p>
                      <p className="text-[#5A554E]">Jaw / Cheek</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-xs text-[#5A554E] py-1">Best Silhouettes:</span>
                  {shapeProfile.recommendedShapes.map((s) => (
                    <Link
                      key={s}
                      to={`/shop?shape=${s}`}
                      className="px-3 py-1 bg-[#EBE5D9] text-xs text-[#171717] hover:bg-[#171717] hover:text-[#F5F1E9] transition-colors"
                    >
                      {s}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Mandatory honest styling disclaimer */}
              <div className="pt-4 border-t border-[#171717]/10 flex items-start gap-2.5 text-xs text-[#5A554E]">
                <Info className="w-4 h-4 text-[#B69A72] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Styling Advisory:</strong> KLARA face shape classifications and silhouette
                  pairings are editorial styling suggestions based on proportional landmarks, not
                  guaranteed optical or clinical facial measurements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Frames */}
      <section className="border-t border-[#111111]/15 bg-[#E6DFD2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6E5432]">
                Curated for {selectedShape} Proportions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#111111] mt-1">
                Recommended KLARA Frames
              </h2>
            </div>
            <Link
              to="/virtual-try-on"
              className="text-xs font-medium uppercase tracking-[0.18em] text-[#111111] hover:text-[#6E5432] border-b border-[#111111]/40 pb-1 inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <Camera className="w-3.5 h-3.5 text-[#6E5432]" /> Try Them On Live
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {recommendedProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
