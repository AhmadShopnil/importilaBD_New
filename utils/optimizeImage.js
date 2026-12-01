/**
 * Inserts Cloudinary on-the-fly optimization (`f_auto,q_auto,w_<width>,c_limit`)
 * so images are served as compressed WebP/AVIF sized for the viewport without using
 * Vercel's Image Optimization quota.
 */
export function optimizeCloudinaryUrl(url, width = 800) {
  if (!url || typeof url !== "string") return url;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (url.toLowerCase().endsWith(".svg")) return url;
  if (url.includes("/upload/f_auto") || url.includes("/upload/q_auto")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
}
