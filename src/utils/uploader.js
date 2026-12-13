/**
 * Utility to compress an image file to a base64 Data URL (used as fallback for production)
 */
export const compressImageToBase64 = (file, maxWidth = 600, maxHeight = 600, quality = 0.85) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => resolve(e.target.result); // Fallback to raw data URL
    };
    reader.onerror = (err) => reject(err);
  });
};

/**
 * Universal File & Image Upload Helper
 * Tries local Vite dev server /api/upload endpoint first.
 * If server endpoint is unavailable (e.g. Firebase Hosting, production deployment), 
 * gracefully converts the image/file to a Data URL string so updates succeed 100% everywhere.
 */
export const uploadFileWithFallback = async (file, category = 'profile') => {
  const reader = new FileReader();
  const rawBase64 = await new Promise((resolve, reject) => {
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
  });

  try {
    const fileExt = file.name.split('.').pop() || 'png';
    const filename = `file_${Date.now()}.${fileExt}`;

    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: filename,
        category: category,
        base64Data: rawBase64
      })
    });

    const contentType = response.headers.get('content-type');
    if (response.ok && contentType && contentType.includes('application/json')) {
      const data = await response.json();
      if (data && data.success && data.fileURL) {
        return data.fileURL;
      }
    }
  } catch (e) {
    console.warn("Local API upload endpoint unavailable. Falling back to compressed Data URL.", e);
  }

  // Fallback for Production / Firebase Hosting deployment:
  if (file.type.startsWith('image/')) {
    const maxDim = category === 'profile' ? 300 : 800;
    return await compressImageToBase64(file, maxDim, maxDim, 0.75);
  }

  return rawBase64;
};

/**
 * Safe File Deletion Helper
 * Tries local Vite dev server /api/delete endpoint if available.
 * Safely ignores non-JSON / HTML responses in static production hosting.
 */
export const deleteFileWithFallback = async (fileURL) => {
  if (!fileURL || !fileURL.startsWith('/media/')) return true;
  try {
    const response = await fetch('/api/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileURL })
    });
    const contentType = response.headers.get('content-type');
    if (response.ok && contentType && contentType.includes('application/json')) {
      const data = await response.json();
      return data.success;
    }
  } catch (e) {
    console.warn("Local API delete endpoint unavailable in production environment.", e);
  }
  return true;
};
