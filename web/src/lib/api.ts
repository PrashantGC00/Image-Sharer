const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export interface UploadResponse {
  message: string;
  file: string;
}

export interface ImageMeta {
  id: string;
  path: string;
}

export async function uploadImage(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("image", file);

  const res = await fetch(`${API_URL}/images`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? `Upload failed (${res.status})`);
  }

  return res.json();
}

export async function getImage(id: string): Promise<ImageMeta> {
  const res = await fetch(`${API_URL}/images/${id}`);
  if (!res.ok) {
    throw new Error(`Image not found (${res.status})`);
  }
  return res.json();
}

export async function deleteImage(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/images/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`Delete failed (${res.status})`);
  }
}

export function imageSrc(path: string): string {
  const origin = API_URL.replace(/\/api\/?$/, "");
  const cleanPath = path.replace(/^\/?/, "/");
  return `${origin}${cleanPath}`;
}
