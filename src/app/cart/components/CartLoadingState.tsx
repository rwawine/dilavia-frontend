"use client";

import React from "react";
import { PageHeader } from "@/shared/ui/PageHeader";
import styles from "../page.module.css";
import { useCartStrings } from "@/app/providers/UiStringsProvider";

export const CartLoadingState = () => {
  const s = useCartStrings();
  return (
    <div className={styles.container}>
      <PageHeader
        breadcrumbs={[
          { label: s.breadcrumbHome, href: "/" },
          { label: s.breadcrumbCart, href: "/cart" },
        ]}
        title={s.title}
      />
      <div className={styles.emptyCartModern}>
        <h1 className={styles.emptyCartTitle}>{s.loadingTitle}</h1>
      </div>
    </div>
  );
};
