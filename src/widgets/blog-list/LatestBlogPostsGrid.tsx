"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BlogPost, getPostThumbnail } from "@/entities/blog";
import cardStyles from "./BlogCard.module.css";
import styles from "./LatestBlogPosts.module.css";
import { useBlogStrings } from "@/app/providers/UiStringsProvider";

interface LatestBlogPostsGridProps {
  posts: BlogPost[];
}

export default function LatestBlogPostsGrid({
  posts,
}: LatestBlogPostsGridProps) {
  const b = useBlogStrings();
  return (
    <div className={styles.sliderContainer}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 340px))",
          gap: "24px",
          justifyContent: "center",
          padding: "32px 0",
        }}
      >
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
              <span className={cardStyles.blog_card__more}>{b.readMore}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
