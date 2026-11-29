import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

const WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let visionPromise = null;
const instances = {
  VIDEO: null,
  IMAGE: null,
};

async function getVision() {
  if (!visionPromise) {
    visionPromise = FilesetResolver.forVisionTasks(WASM_URL).catch(() =>
      FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      )
    );
  }
  return visionPromise;
}

export async function getFaceLandmarker(runningMode = 'VIDEO') {
  if (instances[runningMode]) {
    return instances[runningMode];
  }

  const vision = await getVision();
  const landmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_URL,
      delegate: 'GPU',
    },
    runningMode,
    numFaces: 1,
    minFaceDetectionConfidence: 0.45,
    minFacePresenceConfidence: 0.45,
    minTrackingConfidence: 0.45,
  }).catch(async () => {
    // Fallback to CPU delegate if WebGL GPU initialization fails on a device
    return FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL,
        delegate: 'CPU',
      },
      runningMode,
      numFaces: 1,
    });
  });

  instances[runningMode] = landmarker;
  return landmarker;
}

/**
 * Maps a normalized landmark (0..1) into an object-cover rendered container box.
 */
export function mapCoveredPoint(
  normX,
  normY,
  srcWidth,
  srcHeight,
  boxWidth,
  boxHeight,
  mirrored = false
) {
  const scale = Math.max(boxWidth / srcWidth, boxHeight / srcHeight);
  const renderedW = srcWidth * scale;
  const renderedH = srcHeight * scale;
  const offsetX = (boxWidth - renderedW) / 2;
  const offsetY = (boxHeight - renderedH) / 2;
  const rawX = mirrored ? 1 - normX : normX;
  return {
    x: rawX * renderedW + offsetX,
    y: normY * renderedH + offsetY,
  };
}

/**
 * Computes eyewear alignment transform from MediaPipe 468 landmarks.
 */
export function computeEyewearTransform(
  landmarks,
  srcWidth,
  srcHeight,
  boxWidth,
  boxHeight,
  mirrored = false
) {
  if (!landmarks || landmarks.length < 460) return null;

  const leftOuter = mapCoveredPoint(
    landmarks[33].x,
    landmarks[33].y,
    srcWidth,
    srcHeight,
    boxWidth,
    boxHeight,
    mirrored
  );
  const rightOuter = mapCoveredPoint(
    landmarks[263].x,
    landmarks[263].y,
    srcWidth,
    srcHeight,
    boxWidth,
    boxHeight,
    mirrored
  );
  const leftTemple = mapCoveredPoint(
    landmarks[127].x,
    landmarks[127].y,
    srcWidth,
    srcHeight,
    boxWidth,
    boxHeight,
    mirrored
  );
  const rightTemple = mapCoveredPoint(
    landmarks[356].x,
    landmarks[356].y,
    srcWidth,
    srcHeight,
    boxWidth,
    boxHeight,
    mirrored
  );
  const noseBridge = mapCoveredPoint(
    landmarks[6].x,
    landmarks[6].y,
    srcWidth,
    srcHeight,
    boxWidth,
    boxHeight,
    mirrored
  );

  // When mirrored horizontally, left/right outer points swap visually
  const pLeft = mirrored ? rightOuter : leftOuter;
  const pRight = mirrored ? leftOuter : rightOuter;
  const tLeft = mirrored ? rightTemple : leftTemple;
  const tRight = mirrored ? leftTemple : rightTemple;

  const dx = pRight.x - pLeft.x;
  const dy = pRight.y - pLeft.y;
  const angleRad = Math.atan2(dy, dx);
  const angleDeg = (angleRad * 180) / Math.PI;

  const eyeOuterDist = Math.hypot(dx, dy);
  const templeDist = Math.hypot(tRight.x - tLeft.x, tRight.y - tLeft.y);

  // Blend temple span & outer eye distance for natural optical frame proportion
  const frameWidth = Math.max(templeDist * 0.98, eyeOuterDist * 1.46);
  const frameHeight = frameWidth * (140 / 300);

  const centerX = (pLeft.x + pRight.x) * 0.5 * 0.45 + noseBridge.x * 0.55;
  const centerY = (pLeft.y + pRight.y) * 0.5 * 0.55 + noseBridge.y * 0.45;

  return {
    centerX,
    centerY,
    frameWidth,
    frameHeight,
    angleDeg,
  };
}

/**
 * Classifies face geometry into Oval, Round, Square, Heart, or Diamond
 * from MediaPipe 468 normalized landmarks.
 */
export function classifyFaceShape(landmarks) {
  if (!landmarks || landmarks.length < 460) return null;

  const dist = (a, b) =>
    Math.hypot(landmarks[a].x - landmarks[b].x, landmarks[a].y - landmarks[b].y);

  const foreheadWidth = dist(54, 284);
  const cheekboneWidth = dist(234, 454);
  const jawWidth = dist(172, 397);
  const chinTip = dist(149, 378);
  const faceLength = dist(10, 152);

  const lengthToCheek = faceLength / Math.max(cheekboneWidth, 0.001);
  const foreheadToJaw = foreheadWidth / Math.max(jawWidth, 0.001);
  const cheekToForehead = cheekboneWidth / Math.max(foreheadWidth, 0.001);
  const cheekToJaw = cheekboneWidth / Math.max(jawWidth, 0.001);

  let shape = 'Oval';
  if (lengthToCheek < 1.18 && cheekToJaw > 1.08 && chinTip / jawWidth < 0.72) {
    shape = 'Round';
  } else if (foreheadToJaw > 1.16 && chinTip / foreheadWidth < 0.56) {
    shape = 'Heart';
  } else if (cheekToForehead > 1.09 && cheekToJaw > 1.14) {
    shape = 'Diamond';
  } else if (Math.abs(foreheadWidth - jawWidth) / cheekboneWidth < 0.1 && lengthToCheek < 1.28) {
    shape = 'Square';
  } else {
    shape = 'Oval';
  }

  return {
    shape,
    metrics: {
      lengthRatio: Number(lengthToCheek.toFixed(2)),
      foreheadRatio: Number((foreheadWidth / cheekboneWidth).toFixed(2)),
      jawRatio: Number((jawWidth / cheekboneWidth).toFixed(2)),
    },
    points: {
      foreheadLeft: landmarks[54],
      foreheadRight: landmarks[284],
      cheekLeft: landmarks[234],
      cheekRight: landmarks[454],
      jawLeft: landmarks[172],
      jawRight: landmarks[397],
      top: landmarks[10],
      chin: landmarks[152],
    },
  };
}
