"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/shared/ui";
import { Container } from "@/shared/ui/Container";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs/Breadcrumbs";
import styles from "./404/NotFound.module.css";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app/error]", error);
  }, [error]);

  return (
    <div className={styles.container}>
      <Container>
        <Breadcrumbs
          items={[
            { label: "Главная", href: "/" },
            { label: "Ошибка 500", href: "" },
          ]}
        />
      </Container>
      <div className={styles.content}>
        <h1 className={styles.title}>500</h1>
        <h2 className={styles.subtitle}>Что-то пошло не так</h2>
        <p className={styles.description}>
          Не удалось загрузить страницу. Попробуйте обновить — если ошибка
          повторяется, мы уже знаем о ней и работаем над исправлением.
        </p>
        <div className={styles.actions}>
          <Button.Root onClick={reset} variant="primary" mode="filled">
            Попробовать снова
          </Button.Root>
          <Button.Root asChild variant="primary" mode="filled">
            <Link href="/">На главную</Link>
          </Button.Root>
        </div>
      </div>
    </div>
  );
}
