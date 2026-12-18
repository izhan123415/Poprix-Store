export const OPTIMIZE_SIZE_THRESHOLD_BYTES = 260 * 1024; // 260 KB
export const MAX_IMAGE_DIMENSION_PX = 1920;

const SKIP_OPTIMIZE_EXT = /\.(svg|gif|ico|cur|apng|mp4|m4v|webm|mov|ogv|ogg)$/i;
const SKIP_OPTIMIZE_MIME = /^(image\/(svg\+xml|gif|x-icon|vnd\.microsoft\.icon|apng)|video\/)/i;

export function shouldOptimizeImageFile(
  filename: string,
  mimeType: string,
  byteLength: number
): boolean {
  if (byteLength <= OPTIMIZE_SIZE_THRESHOLD_BYTES) return false;
  if (SKIP_OPTIMIZE_EXT.test(filename.trim())) return false;
  if (SKIP_OPTIMIZE_MIME.test(mimeType.trim())) return false;
  return true;
}

export function computeScaledDimensions(
  width: number,
  height: number,
  maxDim: number = MAX_IMAGE_DIMENSION_PX
): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: 1, height: 1 };
  }
  const longest = Math.max(width, height);
  if (longest <= maxDim) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const scale = maxDim / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function replaceExtension(filename: string, nextExt: string): string {
  const clean = filename.trim() || 'avor-asset';
  if (/\.[a-z0-9]{2,6}$/i.test(clean)) {
    return clean.replace(/\.[a-z0-9]{2,6}$/i, `.${nextExt}`);
  }
  return `${clean}.${nextExt}`;
}

async function decodeImageSource(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }
  const objectUrl = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Decode failed'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses & resizes large raster images (> 260 KB) client-side to fast WebP/JPEG
 * before uploading so multi-megabyte photos upload in ~200ms in a single request.
 * Safely returns the original File for SVGs, GIFs, small assets, or unsupported codecs.
 */
export async function optimizeImageForFastUpload(file: File): Promise<File> {
  if (!shouldOptimizeImageFile(file.name, file.type, file.size)) {
    return file;
  }
  if (typeof document === 'undefined') {
    return file;
  }

  const TARGET_BYTES = 420 * 1024; // Stays comfortably below server inline embedding limit (520 KB)
  const dimensionSteps = [MAX_IMAGE_DIMENSION_PX, 1440, 1200];
  const webpQualities = [0.86, 0.78, 0.7, 0.62];
  const jpegQualities = [0.84, 0.74, 0.64];

  let decoded: Awaited<ReturnType<typeof decodeImageSource>> | null = null;
  try {
    decoded = await decodeImageSource(file);

    let bestBlob: Blob | null = null;
    let bestExt = 'webp';

    for (const maxDim of dimensionSteps) {
      const { width, height } = computeScaledDimensions(decoded.width, decoded.height, maxDim);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;

      ctx.drawImage = ctx.drawImage.bind(ctx);
      decoded.draw(ctx, width, height);

      for (const quality of webpQualities) {
        const candidate = await canvasToBlobAsync(canvas, 'image/webp', quality);
        if (!candidate || candidate.size === 0 || candidate.type !== 'image/webp') {
          break;
        }
        if (!bestBlob || candidate.size < bestBlob.size) {
          bestBlob = candidate;
          bestExt = 'webp';
        }
        if (candidate.size <= TARGET_BYTES) {
          break;
        }
      }

      if (bestBlob && bestBlob.size <= TARGET_BYTES) {
        break;
      }

      if (!bestBlob || bestBlob.type !== 'image/webp') {
        for (const quality of jpegQualities) {
          const candidate = await canvasToBlobAsync(canvas, 'image/jpeg', quality);
          if (!candidate || candidate.size === 0) continue;
          if (!bestBlob || candidate.size < bestBlob.size) {
            bestBlob = candidate;
            bestExt = 'jpg';
          }
          if (candidate.size <= TARGET_BYTES) {
            break;
          }
        }
      }

      if (bestBlob && bestBlob.size <= TARGET_BYTES) {
        break;
      }
    }

    if (!bestBlob || bestBlob.size === 0 || bestBlob.size >= file.size * 0.95) {
      return file;
    }

    return new File([bestBlob], replaceExtension(file.name, bestExt), {
      type: bestBlob.type || (bestExt === 'webp' ? 'image/webp' : 'image/jpeg'),
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  } finally {
    decoded?.cleanup();
  }
}
