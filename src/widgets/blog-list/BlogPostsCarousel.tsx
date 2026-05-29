"use client";
import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import Image from "next/image";
import Link from "next/link";
import "swiper/css";
import { BlogPost, getPostThumbnail } from "@/entities/blog";
import styles from "./LatestBlogPosts.module.css";
import cardStyles from "./BlogCard.module.css";
import { useBlogStrings } from "@/app/providers/UiStringsProvider";

interface BlogPostsCarouselProps {
  posts: BlogPost[];
}

export default function BlogPostsCarousel({ posts }: BlogPostsCarouselProps) {
  const b = useBlogStrings();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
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
          {posts.slice(0, 3).map((post) => (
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

  return (
    <div className={styles.sliderContainer}>
      <Swiper
        modules={[Autoplay]}
        autoplay={{ delay: 3500, disableOnInteraction: false }}
        loop={posts.length > 3}
        slidesPerView={1}
        spaceBetween={24}
        breakpoints={{
          600: { slidesPerView: 2 },
          900: { slidesPerView: 3 },
        }}
        className={styles.swiper}
      >
        {posts.map((post) => (
          <SwiperSlide key={post.id} className={styles.slide}>
            <Link href={`/blog/${post.slug}`} className={cardStyles.blog_card}>
              <div className={cardStyles.blog_card__image}>
                {(post.coverImage || (post.thumbnail && post.thumbnail.length > 0)) && (
                  <Image
                    src={(post.coverImage?.url || post.thumbnail?.[0]?.url) as string}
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
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
