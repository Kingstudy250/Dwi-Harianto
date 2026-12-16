export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  originalSizeKb: number;
  compressedSizeKb: number;
}

export function computeScaledDimensions(
  srcWidth: number,
  srcHeight: number,
  maxWidth = 900
): { width: number; height: number } {
  if (srcWidth <= 0 || srcHeight <= 0) {
    return { width: maxWidth, height: maxWidth };
  }
  if (srcWidth <= maxWidth) {
    return { width: Math.round(srcWidth), height: Math.round(srcHeight) };
  }
  const ratio = maxWidth / srcWidth;
  return {
    width: Math.round(maxWidth),
    height: Math.max(1, Math.round(srcHeight * ratio)),
  };
}

export function estimateDataUrlSizeKb(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const payload = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const approxBytes = Math.ceil((payload.length * 3) / 4);
  return Math.max(1, Math.round(approxBytes / 1024));
}

export function formatSha256Hex(rawHash: string): string {
  const clean = rawHash.replace(/^0x/i, '').toLowerCase();
  const seed = clean || '9a3f8c21d04b7e12';
  let out = '';
  let acc = 0x9e3779b9;
  for (let i = 0; out.length < 64; i++) {
    const ch = seed.charCodeAt(i % seed.length);
    acc = Math.imul(acc ^ ch ^ (i + 1), 0x85ebca6b) >>> 0;
    out += acc.toString(16).padStart(8, '0');
  }
  return `0x${out.slice(0, 64)}`;
}

export function generateDeterministicQrMatrix(seed: string, gridSize = 21): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        if (r0 + r < gridSize && c0 + c < gridSize) {
          matrix[r0 + r][c0 + c] = isBorder || isCore;
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, gridSize - 7);
  drawFinder(gridSize - 7, 0);

  let state = 0x517cc1b7;
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 2654435761) >>> 0;
  }

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= gridSize - 8;
      const inBottomLeft = r >= gridSize - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      state = Math.imul(state ^ (r * 31 + c * 17 + 1), 1597334677) >>> 0;
      matrix[r][c] = (state & 3) !== 0 && (state & 1) === 1;
    }
  }

  return matrix;
}

export async function compressImageFile(
  file: File,
  options?: { maxWidth?: number; quality?: number }
): Promise<CompressedImageResult> {
  const maxWidth = options?.maxWidth ?? 900;
  const quality = options?.quality ?? 0.78;

  if (!file.type.startsWith('image/')) {
    throw new Error('Berkas yang dipilih harus berupa gambar (JPG, PNG, atau WebP).');
  }

  const originalSizeKb = Math.max(1, Math.round(file.size / 1024));

  const sourceDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca berkas gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Format gambar tidak dapat diproses oleh browser.'));
    el.src = sourceDataUrl;
  });

  const target = computeScaledDimensions(img.naturalWidth || img.width, img.naturalHeight || img.height, maxWidth);
  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Konteks kanvas browser tidak tersedia untuk kompresi foto.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, target.width, target.height);
  ctx.drawImage(img, 0, 0, target.width, target.height);

  const compressedUrl = canvas.toDataURL('image/jpeg', quality);
  return {
    dataUrl: compressedUrl,
    width: target.width,
    height: target.height,
    originalSizeKb,
    compressedSizeKb: estimateDataUrlSizeKb(compressedUrl),
  };
}
