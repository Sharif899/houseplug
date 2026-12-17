export const MAX_LISTING_IMAGES = 10;
export const MAX_AGENT_ACTIVE_LISTINGS = 100;
export const MAX_AGENT_DAILY_LISTINGS = 20;

// Resize and compress in the browser before upload. Agent photos already
// listed are never changed; this only applies to new uploads.
export async function compressImage(file: File): Promise<File> {
  if (file.size < 350 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
}
