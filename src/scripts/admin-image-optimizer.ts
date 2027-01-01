export type TargetImageFormat = 'image/webp' | 'image/jpeg' | 'image/png';

export type ResizeMode = 'slot' | 'hd' | 'original';

export interface OptimizeOptions {
  format: TargetImageFormat;
  quality: number;
  resizeMode: ResizeMode;
  slotMaxWidth: number;
  slotMaxHeight: number;
}

export interface OptimizedImageResult {
  file: File;
  blob: Blob;
  previewDataUrl: string;
  mimeType: TargetImageFormat;
  extension: 'webp' | 'jpg' | 'png';
  originalBytes: number;
  originalWidth: number;
  originalHeight: number;
  originalMimeType: string;
  outputBytes: number;
  outputWidth: number;
  outputHeight: number;
  savedPercent: number;
  keptOriginal: boolean;
  fallbackNotice: string | null;
}

const MIME_TO_EXT: Record<TargetImageFormat, 'webp' | 'jpg' | 'png'> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function formatShortMime(mime: string): string {
  if (mime === 'image/jpeg') return 'JPG';
  if (mime === 'image/webp') return 'WEBP';
  if (mime === 'image/png') return 'PNG';
  if (mime === 'image/avif') return 'AVIF';
  if (mime === 'image/gif') return 'GIF';
  if (mime === 'image/bmp') return 'BMP';
  return mime.replace('image/', '').toUpperCase() || 'IMG';
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not read the selected image file.'));
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadHtmlImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This image format could not be decoded by your browser.'));
    img.src = dataUrl;
  });
}

interface DecodedSource {
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}

async function decodeImageFile(file: File): Promise<DecodedSource> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to FileReader + HTMLImageElement below
    }
  }
  const dataUrl = await readAsDataUrl(file);
  const img = await loadHtmlImage(dataUrl);
  return {
    width: img.naturalWidth,
    height: img.naturalHeight,
    draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
    cleanup: () => {
      img.src = '';
    },
  };
}

function computeTargetDimensions(
  srcW: number,
  srcH: number,
  options: OptimizeOptions,
): { width: number; height: number } {
  let maxW = 2560;
  let maxH = 2560;
  if (options.resizeMode === 'slot') {
    maxW = Math.max(400, options.slotMaxWidth);
    maxH = Math.max(400, Math.max(options.slotMaxHeight, options.slotMaxWidth));
  } else if (options.resizeMode === 'hd') {
    maxW = 1920;
    maxH = 1920;
  }
  const scale = Math.min(1, maxW / srcW, maxH / srcH);
  return {
    width: Math.max(1, Math.round(srcW * scale)),
    height: Math.max(1, Math.round(srcH * scale)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: TargetImageFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not convert image in this browser.'));
      },
      mimeType,
      mimeType === 'image/png' ? undefined : quality,
    );
  });
}

function normaliseOutputMime(rawType: string): TargetImageFormat {
  if (rawType === 'image/webp' || rawType === 'image/jpeg' || rawType === 'image/png') {
    return rawType;
  }
  return 'image/png';
}

function stripExtension(name: string): string {
  const cleaned = name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'image';
}

export async function optimizeImageFile(
  file: File,
  options: OptimizeOptions,
): Promise<OptimizedImageResult> {
  if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|avif|gif|bmp)$/i.test(file.name)) {
    throw new Error('Please choose a valid image file (JPG, PNG, WebP, AVIF, GIF or BMP).');
  }

  const decoded = await decodeImageFile(file);
  try {
    const target = computeTargetDimensions(decoded.width, decoded.height, options);
    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas image processing is unavailable in this browser.');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (options.format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, target.width, target.height);
    }
    decoded.draw(ctx, target.width, target.height);

    let blob = await canvasToBlob(canvas, options.format, options.quality);
    let actualMime = normaliseOutputMime(blob.type || options.format);
    let fallbackNotice: string | null = null;

    if (options.format === 'image/webp' && actualMime !== 'image/webp') {
      blob = await canvasToBlob(canvas, 'image/jpeg', options.quality);
      actualMime = normaliseOutputMime(blob.type || 'image/jpeg');
      fallbackNotice = 'Your browser does not support WebP encoding, so this image was optimised as JPEG.';
    }

    const sameSupportedFormat =
      (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')
      && file.type === actualMime;
    const unchangedSize = target.width === decoded.width && target.height === decoded.height;
    let keptOriginal = false;

    if (sameSupportedFormat && unchangedSize && file.size > 0 && blob.size > file.size) {
      blob = file;
      keptOriginal = true;
    }

    // Use data: URI for preview to satisfy strict CSP img-src 'self' data:
    const previewDataUrl = keptOriginal
      ? await readAsDataUrl(file)
      : canvas.toDataURL(actualMime, actualMime === 'image/png' ? undefined : options.quality);

    const ext = MIME_TO_EXT[actualMime];
    const outputFile = new File([blob], `${stripExtension(file.name)}.${ext}`, {
      type: actualMime,
      lastModified: Date.now(),
    });
    const savedPercent = file.size > 0
      ? Math.round(((file.size - outputFile.size) / file.size) * 100)
      : 0;

    return {
      file: outputFile,
      blob,
      previewDataUrl,
      mimeType: actualMime,
      extension: ext,
      originalBytes: file.size,
      originalWidth: decoded.width,
      originalHeight: decoded.height,
      originalMimeType: file.type || 'image/*',
      outputBytes: outputFile.size,
      outputWidth: target.width,
      outputHeight: target.height,
      savedPercent,
      keptOriginal,
      fallbackNotice,
    };
  } finally {
    decoded.cleanup();
  }
}
