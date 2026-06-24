const REMOVE_BG_API_KEY = 'MMouMsaebiqGrYB7iCJVcGXy';

export const validateImageFile = (file) => {
  return file && file.type.startsWith('image/');
};

export async function removeBgViaApi(rawFile) {
  const formData = new FormData();
  formData.append('image_file', rawFile);
  formData.append('size', 'auto');

  const response = await fetch('https://api.remove.bg/v1.0/removebg', {
    method: 'POST',
    headers: {
      'X-Api-Key': REMOVE_BG_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const errorMsg = data?.errors?.[0]?.title || `Server responded with status ${response.status}`;
    throw new Error(errorMsg);
  }

  const blob = await response.blob();
  const fileUrl = window.URL.createObjectURL(blob);

  return {
    fileUrl,
    fileName: rawFile.name.replace(/\.(png|jpe?g|webp)$/i, '') + '-no-bg.png',
    fileSize: blob.size,
  };
}
