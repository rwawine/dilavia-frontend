"use client";

import styles from "./NotFound.module.css";
import Link from "next/link";
import React from "react";
import BackButton from "./BackButton";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs/Breadcrumbs";
import { Button } from "@/shared/ui";
import { useNotFoundStrings } from "@/app/providers/UiStringsProvider";

export default function Page() {
  const s = useNotFoundStrings();
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <Breadcrumbs
          items={[
            { label: s.breadcrumbHome, href: "/" },
            { label: s.breadcrumb404, href: "/404" },
          ]}
        />
        <h1 className={styles.title}>{s.code}</h1>
        <h2 className={styles.subtitle}>{s.title}</h2>
        <p className={styles.description}>{s.description}</p>
        <div className={styles.actions}>
          <BackButton />
          <Button asChild variant="primary">
            <Link href="/">{s.homeButton}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
