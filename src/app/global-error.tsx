"use client";

/**
 * Глобальный error boundary — последний рубеж: ловит ошибки, возникшие в самом
 * root-layout (где обычный error.tsx уже не помогает). ДОЛЖЕН рендерить
 * собственные <html>/<body>, т.к. заменяет корневой layout целиком.
 */

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app/global-error]", error);
  }, [error]);

  return (
    <html lang="ru">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600 }}>
          Произошла ошибка
        </h1>
        <p style={{ color: "#666", maxWidth: 480 }}>
          Сервис временно недоступен. Пожалуйста, попробуйте обновить страницу.
        </p>
        <button
          onClick={reset}
          style={{
            padding: "0.6rem 1.2rem",
            border: "1px solid #111",
            background: "#111",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Обновить
        </button>
      </body>
    </html>
  );
}
