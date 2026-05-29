import { fetchBlogPosts, BlogPost, getPostThumbnail } from "@/entities/blog";
import { BlogListSchema } from "@/widgets/blog-list/SEO";
import Link from "next/link";
import Image from "next/image";
import { PageHeader } from "@/shared/ui/PageHeader";
import styles from "./BlogPost.module.css";
import { Metadata } from "next";
import { generatePageMetadata } from "@/lib/metadata";
import { getUiStrings } from "@/services/uiStrings";

// Dynamic rendering for searchParams, with ISR caching
// export const dynamic = "force-dynamic"; // Removed to allow ISR
export const revalidate = 3600; // Cache for 1 hour

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata(
  props: BlogPageProps,
): Promise<Metadata> {
  const searchParams = await props.searchParams;
  const currentPage = Number(searchParams.page) || 1;
  const pageSize = 12;

  try {
    // Получаем общее количество страниц для определения next
    const { meta } = await fetchBlogPosts(currentPage, pageSize);
    const totalPages = meta?.pagination?.pageCount || 1;

    const baseMetadata = generatePageMetadata(
      {
        title:
          currentPage > 1
            ? `Блог мебельной фабрики Dilavia — страница ${currentPage}`
            : "Блог мебельной фабрики Dilavia — советы, тренды, обзоры",
        description:
          "Читайте наш блог: советы по выбору диванов и кроватей, тренды в дизайне интерьера, секреты уютного дома от экспертов Dilavia.",
        keywords:
          "блог мебель, советы по выбору дивана, дизайн интерьера минск, мебельные тренды 2026",
      },
      "/blog",
    );

    // Добавляем prev/next для пагинации (SEO best practice)
    const alternates: Metadata["alternates"] = {
      canonical: "https://dilavia.by/blog",
    };

    if (currentPage > 1) {
      (alternates as Record<string, unknown>).prev =
        currentPage === 2
          ? "https://dilavia.by/blog"
          : `https://dilavia.by/blog?page=${currentPage - 1}`;
    }

    if (currentPage < totalPages) {
      (alternates as Record<string, unknown>).next =
        `https://dilavia.by/blog?page=${currentPage + 1}`;
    }

    return {
      ...baseMetadata,
      alternates,
    };
  } catch (error) {
    console.error("Error generating metadata for blog:", error);
    return generatePageMetadata(
      {
        title: "Блог мебельной фабрики Dilavia",
        description: "Блог о мебели и интерьере",
      },
      "/blog",
    );
  }
}

export default async function BlogListPage(props: BlogPageProps) {
  const searchParams = await props.searchParams;
  const currentPage = Number(searchParams.page) || 1;
  const pageSize = 12;
  const { blog: s } = await getUiStrings();

  let posts: BlogPost[] = [];
  let totalPages = 0;

  try {
    const { data, meta } = await fetchBlogPosts(currentPage, pageSize);
    posts = data;
    totalPages = meta?.pagination?.pageCount || 0;
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    // Silent fail or return empty state will be handled below by posts.length check
  }

  return (
    <div className={styles.blog}>
      <BlogListSchema posts={posts} />

      <PageHeader
        breadcrumbs={[
          { label: s.breadcrumbHome, href: "/" },
          { label: s.breadcrumbBlog, href: "/blog" },
        ]}
        title={s.listTitle}
      />

      {posts.length > 0 ? (
        <div className={styles.blog__grid}>
          {posts.map((post, index) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className={styles.blog_card}
            >
              <div className={styles.blog_card__image}>
                {getPostThumbnail(post) && (
                  <Image
                    src={getPostThumbnail(post) as string}
                    alt={post.title}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    loading={index < 3 ? "eager" : "lazy"}
                    priority={index === 0}
                  />
                )}
              </div>
              <div className={styles.blog_card__content}>
                <div className={styles.blog_card__date}>
                  {new Date(
                    post.publishedAt || post.createdAt || new Date(),
                  ).toLocaleDateString("ru-RU")}
                </div>
                <h2 className={styles.blog_card__title}>{post.title}</h2>
                <p className={styles.blog_card__description}>
                  {post.description}
                </p>
                <span className={styles.blog_card__more}>{s.readMore}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className={styles.blog__empty}>
          <div className={styles.blog__empty_icon}>{s.emptyIcon}</div>
          <h2 className={styles.blog__empty_title}>{s.emptyTitle}</h2>
          <p className={styles.blog__empty_text}>
            {posts.length === 0 && totalPages === 0
              ? s.emptyTextLoadFailed
              : s.emptyTextPreparing}
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <div className={styles.pagination}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <Link
                key={pageNum}
                href={`/blog?page=${pageNum}`}
                className={`${styles.pagination__item} ${pageNum === currentPage
                  ? styles["pagination__item--active"]
                  : ""
                  }`}
              >
                {pageNum}
              </Link>
            ),
          )}
        </div>
      )}
    </div>
  );
}
