import { SEED_DAMAGE_REPORTS } from '../data/seedData';
import { DamageReport, MediaCloudConfig } from '../types';

const DB_NAME = 'Andean Fruit Company SAS_DB';
const DB_VERSION = 1;
const STORE_NAME = 'damage_reports';
const LOCAL_STORAGE_KEY = 'agrofix_damage_reports_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function normalizeLocalReports(reports: DamageReport[]): DamageReport[] {
  return reports.map((r) =>
    (r.priority as string) === 'critica' ? { ...r, priority: 'alta' } : r
  );
}

function getFromLocalStorage(): DamageReport[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return normalizeLocalReports(JSON.parse(raw) as DamageReport[]);
    }
  } catch {
    // Ignore storage read errors and fall back to seed data
  }
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(SEED_DAMAGE_REPORTS));
  return SEED_DAMAGE_REPORTS;
}

export async function saveAllReports(reports: DamageReport[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_NAME], 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      for (const report of reports) {
        store.put(report);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reports));
  }
}

export async function getReports(): Promise<DamageReport[]> {
  try {
    const db = await openDatabase();
    return await new Promise<DamageReport[]>((resolve) => {
      const tx = db.transaction([STORE_NAME], 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        if (req.result && req.result.length > 0) {
          const sorted = normalizeLocalReports(req.result as DamageReport[]).sort(
            (a, b) =>
              new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
          );
          resolve(sorted);
        } else {
          void saveAllReports(SEED_DAMAGE_REPORTS);
          resolve(SEED_DAMAGE_REPORTS);
        }
      };
      req.onerror = () => {
        resolve(getFromLocalStorage());
      };
    });
  } catch {
    return getFromLocalStorage();
  }
}

export async function saveReport(report: DamageReport): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const req = db
        .transaction([STORE_NAME], 'readwrite')
        .objectStore(STORE_NAME)
        .put(report);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const existing = await getReports();
    const index = existing.findIndex((r) => r.id === report.id);
    if (index >= 0) {
      existing[index] = report;
    } else {
      existing.unshift(report);
    }
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existing));
  }
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        resolve('');
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        resolve(
          compressed.length <= 220000
            ? compressed
            : canvas.toDataURL('image/jpeg', 0.52)
        );
      };
      img.onerror = () => resolve(reader.result as string);
      img.src = reader.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export interface MediaUploadResult {
  url: string;
  uploadedToCloud: boolean;
  rejected?: boolean;
  warning?: string;
}

export function isCloudVideoReady(config?: MediaCloudConfig): boolean {
  return Boolean(
    config?.videosEnabled &&
      config.cloudName.trim().length > 0 &&
      config.uploadPreset.trim().length > 0
  );
}

function uploadVideoToCloudinary(
  file: File,
  stage: 'dano' | 'reparacion',
  cloudName: string,
  uploadPreset: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      cloudName.trim()
    )}/video/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset.trim());
    formData.append('folder', `andean-fruit-mantenimiento/${stage}`);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (onProgress && event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as {
            secure_url?: string;
          };
          if (parsed.secure_url) {
            resolve(parsed.secure_url);
            return;
          }
        } catch {
          // Handled by reject below
        }
      }
      reject(new Error(`Cloudinary HTTP ${xhr.status}`));
    };

    xhr.onerror = () => reject(new Error('Network error uploading video'));
    xhr.ontimeout = () => reject(new Error('Timeout uploading video'));
    xhr.timeout = 120000;
    xhr.send(formData);
  });
}

export async function uploadMediaFileWithCloudSupport(
  file: File,
  stage: 'dano' | 'reparacion',
  onProgress?: (pct: number) => void,
  mediaConfig?: MediaCloudConfig
): Promise<MediaUploadResult> {
  if (file.type.startsWith('image/')) {
    const url = await compressImageFile(file);
    if (!url) {
      return {
        url: '',
        uploadedToCloud: false,
        rejected: true,
        warning: 'No se pudo procesar la fotografía. Intenta tomarla nuevamente.',
      };
    }
    return { url, uploadedToCloud: true };
  }

  if (!isCloudVideoReady(mediaConfig) || !mediaConfig) {
    return {
      url: '',
      uploadedToCloud: false,
      rejected: true,
      warning:
        'Modo Solo Fotos activo en la nube. Para subir videos visibles en todos los dispositivos, el Administrador puede conectar Cloudinary gratis (sin tarjeta) en Cuentas y Configuración.',
    };
  }

  const isOnline =
    typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (!isOnline) {
    return {
      url: '',
      uploadedToCloud: false,
      rejected: true,
      warning:
        'Sin conexión a internet: adjunta fotografías en modo offline (se sincronizan automáticamente al reconectar).',
    };
  }

  const maxBytes = 50 * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      url: '',
      uploadedToCloud: false,
      rejected: true,
      warning:
        'El video supera los 50 MB permitidos en la cuenta gratuita. Graba un clip más corto o adjunta fotografías.',
    };
  }

  try {
    const secureUrl = await uploadVideoToCloudinary(
      file,
      stage,
      mediaConfig.cloudName,
      mediaConfig.uploadPreset,
      onProgress
    );
    return { url: secureUrl, uploadedToCloud: true };
  } catch (err) {
    console.warn('Cloudinary video upload failed:', err);
    return {
      url: '',
      uploadedToCloud: false,
      rejected: true,
      warning:
        'No se pudo subir el video a Cloudinary. Verifica el Cloud Name y que el Upload Preset sea tipo "Unsigned", o adjunta fotografías.',
    };
  }
}

export function readMediaFileAsUrl(file: File): Promise<string> {
  if (file.type.startsWith('image/')) {
    return compressImageFile(file);
  }
  return Promise.resolve('');
}
