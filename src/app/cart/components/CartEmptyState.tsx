"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/shared/ui/Button";
import { PageHeader } from "@/shared/ui/PageHeader";
import styles from "../page.module.css";
import { useCartStrings } from "@/app/providers/UiStringsProvider";

export const CartEmptyState = () => {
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
        <h1 className={styles.emptyCartTitle}>{s.emptyTitle}</h1>
        <p className={styles.emptyCartSubtitle}>{s.emptySubtitle}</p>
        <Button.Root asChild variant="primary" mode="filled">
          <Link href="/catalog">{s.emptyCatalogButton}</Link>
        </Button.Root>
      </div>
    </div>
  );
};
