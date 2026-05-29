import { fetchBlogPosts, getPostThumbnail } from "@/entities/blog";
import styles from "./LatestBlogPosts.module.css";
import cardStyles from "./BlogCard.module.css";
import Link from "next/link";
import Image from "next/image";
import { getUiStrings } from "@/services/uiStrings";

interface LatestBlogPostsProps {
  title?: string;
  excludeSlug?: string;
  limit?: number;
}

export default async function LatestBlogPosts({
  title,
  excludeSlug,
  limit = 6,
}: LatestBlogPostsProps) {
  try {
    const { blog: s } = await getUiStrings();
    const resolvedTitle = title ?? s.latestTitle;
    let { data: posts } = await fetchBlogPosts(1, limit + 1);

    // Exclude current post if we are on a post page
    if (excludeSlug) {
      posts = posts.filter((post) => post.slug !== excludeSlug);
    }

    // Limit to requested number
    posts = posts.slice(0, limit);

    if (posts.length === 0) return null;

    return (
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h2 className={styles.title}>{resolvedTitle}</h2>
            <Link href="/blog" className={styles.allLink}>
              <span>{s.allArticlesLink}</span>
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.0097 15.9394L13.949 12.0001L10.0097 8.06072C9.71682 7.76783 9.71682 7.29296 10.0097 7.00007C10.0097 7.00007 10.0097 7.00007 10.0097 7.00007C10.3026 6.70717 10.7775 6.70717 11.0704 7.00007L15.54 11.4697C15.6807 11.6104 15.7597 11.8011 15.7597 12.0001C15.7597 12.199 15.6807 12.3897 15.54 12.5304L11.0704 17.0001C10.7775 17.2929 10.3026 17.2929 10.0097 17.0001C9.71682 16.7072 9.71682 16.2323 10.0097 15.9394Z"
                  fill="black"
                />
              </svg>
            </Link>
          </div>

          <div className={styles.grid}>
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className={cardStyles.blog_card}
              >
                <div className={cardStyles.blog_card__image}>
                  {getPostThumbnail(post) && (
                    <Image
                      src={getPostThumbnail(post) as string}
                      alt={post.title}
                      fill
                      style={{ objectFit: "cover" }}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  )}
                </div>
                <div className={cardStyles.blog_card__content}>
                  <div className={cardStyles.blog_card__date}>
                    {new Date(
                      post.publishedAt || post.createdAt,
                    ).toLocaleDateString("ru-RU")}
                  </div>
                  <h2 className={cardStyles.blog_card__title}>{post.title}</h2>
                  <p className={cardStyles.blog_card__description}>
                    {post.description}
                  </p>
                  <span className={cardStyles.blog_card__more}>
                    {s.readMore}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    return null;
  }
}
