"use client";

import React from "react";

import { useFavoritesStore } from "@/entities/favorites/store/favoritesStore";
import Link from "next/link";
import { ProductCard } from "@/entities/product";
import styles from "./page.module.css";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Button, AlertDialog } from "@/shared/ui";
import { useFavoritesStrings } from "@/app/providers/UiStringsProvider";

export default function FavoritesPage() {
  const s = useFavoritesStrings();
  const { items, clearFavorites } = useFavoritesStore();
  const [showClearFavoritesDialog, setShowClearFavoritesDialog] =
    React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const totalItemsCount = mounted ? items.length : 0;

  const confirmClearFavorites = () => {
    clearFavorites();
    setShowClearFavoritesDialog(false);
  };

  const pluralizeCount = (n: number) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return s.countOne;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return s.countFew;
    return s.countMany;
  };

  if (totalItemsCount === 0) {
    return (
      <div className={styles.container}>
        <PageHeader
          breadcrumbs={[
            { label: s.breadcrumbHome, href: "/" },
            { label: s.breadcrumbFavorites, href: "/favorites" },
          ]}
          title={s.title}
        />
        <div className={styles.emptyFavoritesModern}>
          <h1 className={styles.emptyFavoritesTitle}>{s.emptyTitle}</h1>
          <p className={styles.emptyFavoritesSubtitle}>{s.emptySubtitle}</p>
          <Button.Root asChild variant="primary" mode="filled">
            <Link href="/catalog">{s.emptyCatalogButton}</Link>
          </Button.Root>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <PageHeader
        breadcrumbs={[
          { label: s.breadcrumbHome, href: "/" },
          { label: s.breadcrumbFavorites, href: "/favorites" },
        ]}
        title={s.title}
      />
      <div className={styles.favoritesHeader}>
        <div className={styles.favoritesCount}>
          {totalItemsCount} {pluralizeCount(totalItemsCount)}
        </div>
        <Button.Root
          variant="error"
          onClick={() => setShowClearFavoritesDialog(true)}
          aria-label={s.clearAriaLabel}
        >
          {s.clearButton}
        </Button.Root>
      </div>

      <div className={styles.favoritesGrid}>
        {items.map((item) => (
          <div key={item.product.id}>
            <ProductCard product={item.product}>
              <ProductCard.Image />
              <ProductCard.Info>
                <ProductCard.Price />
                <ProductCard.Actions />
              </ProductCard.Info>
            </ProductCard>
          </div>
        ))}
      </div>
      <AlertDialog
        open={showClearFavoritesDialog}
        onOpenChange={setShowClearFavoritesDialog}
        title={s.clearDialogTitle}
        description={s.clearDialogDescription}
        cancelLabel={s.clearDialogCancel}
        confirmLabel={s.clearDialogConfirm}
        onCancel={() => setShowClearFavoritesDialog(false)}
        onConfirm={confirmClearFavorites}
        variant="destructive"
      />
    </div>
  );
}
