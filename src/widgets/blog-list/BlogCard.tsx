"use client";

import Link from "next/link";
import Image from "next/image";
import { BlogPost, getPostThumbnail } from "@/entities/blog";
import styles from "./BlogCard.module.css";
import { useBlogStrings } from "@/app/providers/UiStringsProvider";

interface BlogCardProps {
  post: BlogPost;
  className?: string;
}

export function BlogCard({ post, className }: BlogCardProps) {
  const s = useBlogStrings();
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`${styles.blog_card} ${className || ""}`}
    >
      <div className={styles.blog_card__image}>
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
      <div className={styles.blog_card__content}>
        <div className={styles.blog_card__date}>
          {new Date(post.publishedAt || post.createdAt).toLocaleDateString(
            "ru-RU",
          )}
        </div>
        <h2 className={styles.blog_card__title}>{post.title}</h2>
        <p className={styles.blog_card__description}>{post.description}</p>
        <span className={styles.blog_card__more}>{s.readMore}</span>
      </div>
    </Link>
  );
}
