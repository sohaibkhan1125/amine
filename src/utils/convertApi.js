const CONVERT_API_TOKEN = 'O9grmEZRA7BkwhoEGUPjh1eeG7zXHITm';

export const getConvertApiFileUrl = (file) => file?.Url || file?.FileUrl || '';

export const getConvertApiErrorMessage = (data, status) =>
  data?.Message || data?.message || `Server responded with status ${status}`;

export const readFileAsBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const validatePdfFile = async (file) => {
  const header = await file.slice(0, 5).text();
  return header.startsWith('%PDF-');
};

export async function mergePdfsViaConvertApi(files) {
  const fileValues = await Promise.all(
    files.map(async (entry) => ({
      Name: entry.name,
      Data: await readFileAsBase64(entry.file),
    }))
  );

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/merge', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      Parameters: [
        { Name: 'StoreFile', Value: true },
        { Name: 'Files', FileValues: fileValues },
      ],
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const mergedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(mergedFile);

  if (!mergedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: mergedFile.FileName || 'merged-document.pdf',
    fileSize: mergedFile.FileSize,
  };
}

export async function convertPdfToWordViaConvertApi(rawFile) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('StoreFile', 'true'); // Required to get URL back

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/docx', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const convertedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(convertedFile);

  if (!convertedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: convertedFile.FileName || rawFile.name.replace(/\.pdf$/i, '.docx'),
    fileSize: convertedFile.FileSize,
  };
}

export async function convertImagesToPdfViaConvertApi(files) {
  const fileValues = await Promise.all(
    files.map(async (entry) => ({
      Name: entry.name,
      Data: await readFileAsBase64(entry.file),
    }))
  );

  const response = await fetch('https://v2.convertapi.com/convert/images/to/pdf', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      Parameters: [
        { Name: 'StoreFile', Value: true },
        { Name: 'Files', FileValues: fileValues },
      ],
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const convertedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(convertedFile);

  if (!convertedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: convertedFile.FileName || 'images-converted.pdf',
    fileSize: convertedFile.FileSize,
  };
}

export async function convertWordToPdfViaConvertApi(rawFile) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('StoreFile', 'true'); // Required to get URL back

  const response = await fetch('https://v2.convertapi.com/convert/docx/to/pdf', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const convertedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(convertedFile);

  if (!convertedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: convertedFile.FileName || rawFile.name.replace(/\.(docx|doc)$/i, '.pdf'),
    fileSize: convertedFile.FileSize,
  };
}

export async function splitPdfViaConvertApi(rawFile) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('StoreFile', 'true'); // Required to get URLs back

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/split', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const files = data?.Files;

  if (!files || files.length === 0) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return files.map((file, index) => ({
    fileUrl: getConvertApiFileUrl(file),
    fileName: file.FileName || `page-${index + 1}.pdf`,
    fileSize: file.FileSize,
    pageNumber: index + 1,
  }));
}

export async function convertPdfToJpgViaConvertApi(rawFile) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('StoreFile', 'true'); // Required to get URLs back

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/jpg', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const files = data?.Files;

  if (!files || files.length === 0) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return files.map((file, index) => ({
    fileUrl: getConvertApiFileUrl(file),
    fileName: file.FileName || `page-${index + 1}.jpg`,
    fileSize: file.FileSize,
    pageNumber: index + 1,
  }));
}

export async function convertPdfToTextViaConvertApi(rawFile) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('StoreFile', 'true'); // Required to get URL back

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/txt', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const convertedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(convertedFile);

  if (!convertedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: convertedFile.FileName || rawFile.name.replace(/\.pdf$/i, '.txt'),
    fileSize: convertedFile.FileSize,
  };
}

export async function rotatePdfViaConvertApi(rawFile, angle) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('Angle', angle.toString());
  formData.append('StoreFile', 'true');

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/rotate', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const convertedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(convertedFile);

  if (!convertedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: convertedFile.FileName || rawFile.name.replace(/\.pdf$/i, '-rotated.pdf'),
    fileSize: convertedFile.FileSize,
  };
}

export async function convertPdfToExcelViaConvertApi(rawFile) {
  const formData = new FormData();
  formData.append('File', rawFile, rawFile.name);
  formData.append('StoreFile', 'true'); // Required to get URL back

  const response = await fetch('https://v2.convertapi.com/convert/pdf/to/xlsx', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CONVERT_API_TOKEN}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getConvertApiErrorMessage(data, response.status));
  }

  const convertedFile = data?.Files?.[0];
  const fileUrl = getConvertApiFileUrl(convertedFile);

  if (!convertedFile || !fileUrl) {
    throw new Error('Invalid response structure received from ConvertAPI.');
  }

  return {
    fileUrl,
    fileName: convertedFile.FileName || rawFile.name.replace(/\.pdf$/i, '.xlsx'),
    fileSize: convertedFile.FileSize,
  };
}
