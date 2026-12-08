// Prepares a photo in the admin's browser before it is uploaded: turned the
// right way up (phone photos often rely on an EXIF rotation tag), scaled so
// the long edge is at most MAX_EDGE, and compressed. A 6–12 MB phone photo
// typically becomes 300–700 KB with no visible loss in the shop.

export const MAX_EDGE = 2000;
const KEEP_AS_IS_BYTES = 600 * 1024;
const PREPARABLE = new Set(['image/jpeg', 'image/png', 'image/webp']);

// Pure: the size to scale to, keeping the aspect ratio.
export function targetSize(width, height, maxEdge = MAX_EDGE) {
  const longest = Math.max(width, height);
  if (!longest || longest <= maxEdge) return { width, height, scaled: false };
  const ratio = maxEdge / longest;
  return { width: Math.round(width * ratio), height: Math.round(height * ratio), scaled: true };
}

// Pure: how a photo will sit in the shop's 3:4 portrait product frame.
export function photoAdvice(width, height) {
  if (!width || !height) return [];
  const advice = [];
  const ratio = height / width;
  if (width < 900) advice.push({ level: 'warn', text: `Small photo (${width}×${height}). It may look soft on big screens — 1200 px wide or more is best.` });
  if (ratio < 1) advice.push({ level: 'warn', text: 'Landscape photo: the left and right sides are cut off in the portrait product frame. A portrait (upright) photo works best.' });
  else if (ratio > 1.55) advice.push({ level: 'info', text: 'Tall photo: the top and bottom are trimmed in the product frame. Use “Crop focus” so the face isn’t cut.' });
  if (!advice.length) advice.push({ level: 'ok', text: `Good fit (${width}×${height}).` });
  return advice;
}

async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* fall back below */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareImage(file) {
  if (!file || !PREPARABLE.has(file.type)) return file;
  let source;
  try { source = await decode(file); } catch { return file; }
  const width = source.width || source.naturalWidth;
  const height = source.height || source.naturalHeight;
  const size = targetSize(width, height);
  // Already small and a JPEG: nothing to gain.
  if (!size.scaled && file.size <= KEEP_AS_IS_BYTES && file.type === 'image/jpeg') { source.close?.(); return file; }
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, size.width, size.height);
  source.close?.();
  // PNG/WebP may have transparency, so they stay WebP; photos become JPEG.
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
  if (!blob || blob.size >= file.size) return file; // never make it worse
  const name = file.name.replace(/\.[^.]+$/, '') + (type === 'image/jpeg' ? '.jpg' : '.webp');
  return new File([blob], name, { type, lastModified: Date.now() });
}

// Crop focus → CSS object-position for product photos in fixed frames.
export const FOCUS_POSITIONS = { top: 'center 12%', center: 'center center', bottom: 'center 88%' };
export const focusPosition = (focus) => FOCUS_POSITIONS[focus] || FOCUS_POSITIONS.center;
