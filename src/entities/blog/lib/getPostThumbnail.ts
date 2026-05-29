import { BlogPost } from "../model/types";

export function getPostThumbnail(post: BlogPost): string | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getOptimizedUrl = (image: any): string | null => {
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
