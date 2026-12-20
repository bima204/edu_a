import '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

let cachedModel: cocoSsd.ObjectDetection | null = null;
let modelLoadAttempted = false;
let activeScreenStream: MediaStream | null = null;

export function setActiveScreenStream(stream: MediaStream | null) {
  activeScreenStream = stream;
}

export function getActiveScreenStream(): MediaStream | null {
  return activeScreenStream;
}

export function stopActiveScreenStream() {
  if (activeScreenStream) {
    activeScreenStream.getTracks().forEach((t) => t.stop());
    activeScreenStream = null;
  }
}

export async function getDetectionModel(): Promise<cocoSsd.ObjectDetection | null> {
  if (cachedModel) return cachedModel;
  if (modelLoadAttempted) return null;
  modelLoadAttempted = true;
  try {
    cachedModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
    return cachedModel;
  } catch (err) {
    console.warn('[PROCTORING AI] Model load skipped:', err);
    return null;
  }
}

const SUSPICIOUS_MAP: Record<string, string> = {
  'cell phone': 'HP / Smartphone',
  laptop: 'Laptop Tambahan',
  tv: 'Monitor / Layar Tambahan',
  book: 'Buku / Catatan',
  remote: 'Perangkat Remote',
};

export async function detectSuspiciousObjects(
  source: HTMLVideoElement | HTMLCanvasElement,
  options: { flagNoPerson?: boolean } = {}
): Promise<{ suspicious: string[]; personCount: number; raw: string[] }> {
  try {
    const model = await getDetectionModel();
    if (!model) return { suspicious: [], personCount: 1, raw: [] };

    const predictions = await model.detect(source);
    const raw: string[] = [];
    const suspiciousSet = new Set<string>();
    let personCount = 0;

    for (const pred of predictions) {
      if (pred.score < 0.45) continue;
      raw.push(`${pred.class} (${Math.round(pred.score * 100)}%)`);
      if (pred.class === 'person') {
        personCount += 1;
      } else if (SUSPICIOUS_MAP[pred.class]) {
        suspiciousSet.add(SUSPICIOUS_MAP[pred.class]);
      }
    }

    if (personCount > 1) {
      suspiciousSet.add(`Lebih dari 1 Orang (${personCount} orang — indikasi tempat ramai/cafe)`);
    } else if (options.flagNoPerson && personCount === 0) {
      suspiciousSet.add('Peserta tidak terlihat di kamera');
    }

    return {
      suspicious: Array.from(suspiciousSet),
      personCount,
      raw,
    };
  } catch {
    return { suspicious: [], personCount: 1, raw: [] };
  }
}

export function computeFrameDifference(canvasA: HTMLCanvasElement, canvasB: HTMLCanvasElement): number {
  const w = 32;
  const h = 24;
  const tmpA = document.createElement('canvas');
  const tmpB = document.createElement('canvas');
  tmpA.width = w;
  tmpA.height = h;
  tmpB.width = w;
  tmpB.height = h;
  const ctxA = tmpA.getContext('2d');
  const ctxB = tmpB.getContext('2d');
  if (!ctxA || !ctxB) return 100;

  ctxA.drawImage(canvasA, 0, 0, w, h);
  ctxB.drawImage(canvasB, 0, 0, w, h);
  const dataA = ctxA.getImageData(0, 0, w, h).data;
  const dataB = ctxB.getImageData(0, 0, w, h).data;

  let totalDiff = 0;
  const pixels = w * h;
  for (let i = 0; i < dataA.length; i += 4) {
    const lumA = 0.299 * dataA[i] + 0.587 * dataA[i + 1] + 0.114 * dataA[i + 2];
    const lumB = 0.299 * dataB[i] + 0.587 * dataB[i + 1] + 0.114 * dataB[i + 2];
    totalDiff += Math.abs(lumA - lumB);
  }
  return totalDiff / pixels;
}

export function encodeCompressedCanvas(canvas: HTMLCanvasElement, quality = 0.38): string {
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/jpeg', quality);
}

export function captureVideoFrameCompressed(
  video: HTMLVideoElement,
  maxWidth = 400,
  quality = 0.38
): string | null {
  if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    return null;
  }
  const scale = Math.min(1, maxWidth / video.videoWidth);
  const w = Math.max(160, Math.round(video.videoWidth * scale));
  const h = Math.max(120, Math.round(video.videoHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, w, h);
  return encodeCompressedCanvas(canvas, quality);
}

export function captureVideoFrameCanvas(video: HTMLVideoElement, targetW = 240, targetH = 180): HTMLCanvasElement | null {
  if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null;
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, targetW, targetH);
  return canvas;
}

export function stitchPanoramaCompressed(
  frames: HTMLCanvasElement[],
  quality = 0.38,
  labels: string[] = ['1. DEPAN', '2. KIRI', '3. KANAN', '4. MEJA']
): string | null {
  if (!frames.length) return null;
  const tileW = 240;
  const tileH = 180;
  const canvas = document.createElement('canvas');
  canvas.width = tileW * frames.length;
  canvas.height = tileH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  frames.forEach((f, idx) => {
    const x = idx * tileW;
    ctx.drawImage(f, x, 0, tileW, tileH);
    const label = labels[idx];
    if (label) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(x + 6, 6, 74, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(label, x + 10, 18);
    }
  });

  return encodeCompressedCanvas(canvas, quality);
}

export async function captureScreenStreamCompressed(maxWidth = 480, quality = 0.35): Promise<string | null> {
  const stream = activeScreenStream;
  if (!stream || stream.getVideoTracks().every((t) => t.readyState !== 'live')) {
    return null;
  }

  const video = document.createElement('video');
  video.srcObject = stream;
  video.muted = true;
  await video.play().catch(() => {});
  await new Promise((r) => setTimeout(r, 120));
  const dataUrl = captureVideoFrameCompressed(video, maxWidth, quality);
  video.srcObject = null;
  return dataUrl;
}
