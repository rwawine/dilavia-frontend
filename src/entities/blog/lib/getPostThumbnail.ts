import { BlogPost } from "../model/types";

/** Минимальная форма медиа Strapi, нужная для выбора оптимального URL. */
interface MediaLike {
  url?: string | null;
  formats?: Record<string, { url?: string | null } | undefined> | null;
}

export function getPostThumbnail(post: BlogPost): string | null {
  const getOptimizedUrl = (image: MediaLike | null | undefined): string | null => {
    if (!image) return null;
    return (
      image.formats?.medium?.url ||
      image.formats?.small?.url ||
      image.formats?.large?.url ||
      image.url ||
      null
    );
  };

  if (post.coverImage && post.coverImage.url) {
    return getOptimizedUrl(post.coverImage);
  }
  if (post.thumbnail && post.thumbnail.length > 0 && post.thumbnail[0]?.url) {
    return getOptimizedUrl(post.thumbnail[0]);
  }

  // Fallback: search for the first image block inside the post's rich text content
  if (post.content && Array.isArray(post.content)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const extractImage = (nodes: any[]): string | null => {
      if (!nodes) return null;
      for (const node of nodes) {
        if (node.type === "image" && node.image?.url) {
          return getOptimizedUrl(node.image);
        }
        if (node.children && Array.isArray(node.children)) {
          const childImg = extractImage(node.children);
          if (childImg) return childImg;
        }
      }
      return null;
    };
    return extractImage(post.content);
  }

  return null;
}

export interface PostCover {
  url: string;
  width: number;
  height: number;
}

/**
 * Обложка статьи в максимальном качестве и с реальными пропорциями.
 * `getPostThumbnail` отдаёт «medium»-формат (≈750 px) — для шапки статьи он слишком мал
 * и после растягивания на всю ширину мылится, поэтому берём оригинал.
 */
export function getPostCover(post: BlogPost): PostCover | null {
  const image = post.coverImage?.url ? post.coverImage : post.thumbnail?.[0];
  if (image?.url) {
    return {
      url: image.url,
      width: image.width || 1200,
      height: image.height || 675,
    };
  }
  const fallback = getPostThumbnail(post);
  return fallback ? { url: fallback, width: 1200, height: 675 } : null;
}
