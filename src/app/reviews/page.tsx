import React from "react";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Reviews } from "@/features/reviews";
import styles from "./ReviewsPage.module.css";

export default function ReviewsPage() {
  return (
    <main className={styles.pageContainer}>
      <PageHeader
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "Отзывы", href: "/reviews" },
        ]}
        title="Отзывы и рейтинг"
      />
      <Reviews />
    </main>
  );
}
