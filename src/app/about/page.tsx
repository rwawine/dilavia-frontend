import { seoFromCms } from "@/shared/lib/seo/fromCms";
import { Metadata } from "next";
import React from "react";
import Image from "next/image";
import styles from "./AboutPage.module.css";
import { PageHeader } from "@/shared/ui/PageHeader";
import { getAboutData } from "@/services";

import { APP_CONFIG } from "@/config/app.config";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getAboutData();
  return seoFromCms(data.seo ?? null, "/about", {
    title: `О компании ${APP_CONFIG.name} — мебельная фабрика в Минске`,
    description: `Узнайте больше о мебельной фабрике ${APP_CONFIG.name}: наша история, ценности и процесс производства качественной мебели в Минске.`,
    keywords: `мебельная фабрика минск, производство мебели беларусь, о компании ${APP_CONFIG.name.toLowerCase()}`,
  });
}

export default async function AboutPage() {
  const aboutData = await getAboutData();

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: aboutData.T1,
    description: aboutData.T2,
    url: `${APP_CONFIG.baseUrl}/about`,
    mainEntity: {
      "@type": "Organization",
      name: APP_CONFIG.name,
      foundingDate: "2023",
      url: APP_CONFIG.baseUrl,
      logo: `${APP_CONFIG.baseUrl}/images/logo.svg`,
      description: aboutData.T2,
    },
  };

  return (
    <div className={styles.pageContainer}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <PageHeader
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "О компании", href: "/about" },
        ]}
        title={aboutData.T1}
      />

      {aboutData.image1 && aboutData.image1.length > 0 && (
        <section className={styles.banner}>
          <Image
            src={aboutData.image1[0].url}
            alt="Интерьер с мебелью Dilavia"
            layout="fill"
            className={styles.bannerImage}
            priority
          />
        </section>
      )}

      <div className={styles.header}>
        <p className={styles.subtitle}>{aboutData.T2}</p>
      </div>

      {aboutData.inf && aboutData.inf.length > 0 && (
        <section className={styles.features}>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>☘️</span>
            <p>{aboutData.inf[0].t1}</p>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🌍</span>
            <p>{aboutData.inf[0].t2}</p>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>✅</span>
            <p>{aboutData.inf[0].t3}</p>
          </div>
        </section>
      )}

      <section className={styles.interiorSection}>
        {aboutData.image2 && aboutData.image2.length > 0 && (
          <div className={styles.interiorImageWrapper}>
            <Image
              src={aboutData.image2[0].url}
              alt="Стильный интерьер с мебелью"
              width={800}
              height={550}
              className={styles.interiorImage}
              style={{ objectFit: "cover" }}
            />
          </div>
        )}
        <div className={styles.interiorContent}>
          <h2 className={styles.interiorTitle}>{aboutData.t3}</h2>
          <div className={styles.descriptionBox}>
            <p>{aboutData.t3_5}</p>
          </div>
        </div>
      </section>

      <section className={styles.resultSection}>
        <div className={styles.resultLogo}>□ DILAVIA</div>
        <h2 className={styles.resultTitle}>{aboutData.t4}</h2>
      </section>

      <section className={styles.factorySection}>
        <div className={styles.factoryInfo}>
          <h2 className={styles.factoryTitle}>{aboutData.t5}</h2>
          <p className={styles.factoryText}>{aboutData.t5_5}</p>
        </div>
      </section>
    </div>
  );
}
