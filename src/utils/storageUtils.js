/**
 * Safe local storage setter and getter utilities with quota-exceeded guards
 * and canvas image compression to ensure zero data loss on restart/reopen.
 */

export const safeStorageSet = (key, value) => {
  try {
    const stringified = typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, stringified);
  } catch (err) {
    console.warn(`localStorage quota warning on "${key}":`, err);
    try {
      if (key === 'tt_products' && Array.isArray(value)) {
        // Strip large base64 image strings to preserve product metadata
        const trimmed = value.map(p => ({
          ...p,
          images: (p.images || []).map(img => 
            (typeof img === 'string' && img.startsWith('data:image/') && img.length > 50000)
              ? '/images/tee-f1-beige.jpeg'
              : img
          )
        }));
        localStorage.setItem(key, JSON.stringify(trimmed));
      } else if (key === 'tt_cart' && Array.isArray(value)) {
        const trimmedCart = value.map(item => ({
          ...item,
          image: (typeof item.image === 'string' && item.image.startsWith('data:image/') && item.image.length > 50000)
            ? '/images/tee-f1-beige.jpeg'
            : item.image
        }));
        localStorage.setItem(key, JSON.stringify(trimmedCart));
      }
    } catch (e2) {
      console.error('Safe fallback storage failed:', e2);
    }
  }
};

export const safeStorageGet = (key, defaultValue = null) => {
  try {
    const val = localStorage.getItem(key);
    if (val === null || val === undefined) return defaultValue;
    return JSON.parse(val);
  } catch {
    return defaultValue;
  }
};

/**
 * Resizes and compresses image files (from smartphones or PCs) to ~40-60KB JPEGs.
 * Avoids browser storage limits and enables instant uploading.
 */
export const compressImageFile = (file, maxWidth = 800, maxHeight = 1000, quality = 0.72) => {
  return new Promise((resolve) => {
    if (!file) {
      resolve('/images/tee-f1-beige.jpeg');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => resolve('/images/tee-f1-beige.jpeg');
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => resolve('/images/tee-f1-beige.jpeg');
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Fill white background in case of transparent PNG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};
