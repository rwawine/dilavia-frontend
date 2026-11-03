/** Кадр 4:3 для телефона из Cloudinary-картинки (g_auto — вокруг главного объекта); null, если URL не Cloudinary. */
export function cloudinaryMobileCrop(url: string): string | null {
  if (!/^https:\/\/res\.cloudinary\.com\/.+\/image\/upload\//.test(url)) return null;
  return url.replace("/image/upload/", "/image/upload/c_fill,ar_4:3,g_auto,w_1080/");
}
