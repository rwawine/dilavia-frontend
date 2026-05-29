import React from "react";
import styles from "./Container.module.css";

/**
 * Единый контейнер-обёртка контента для всего проекта.
 *
 * Заменяет разрозненные `.container` (в каждом module.css свой) и «голый»
 * `className="container"` без глобального определения. Один источник правды для
 * максимальной ширины (токен --container-max-width), центрирования и боковых
 * отступов.
 *
 * Серверно-совместим (нет "use client"): можно использовать и в server-, и в
 * client-компонентах. Поэтому НЕ реэкспортируется из barrel `@/shared/ui`
 * (он помечен "use client") — импортируйте из `@/shared/ui/Container`.
 *
 * @example
 *   <Container>…</Container>                     // ширина страницы (lg)
 *   <Container size="sm" as="section">…</Container>
 */
export type ContainerSize = "sm" | "md" | "lg" | "xl" | "fluid";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  /** HTML-тег/компонент обёртки (div по умолчанию). */
  as?: React.ElementType;
  /** Вариант максимальной ширины. lg = ширина страницы (по умолчанию). */
  size?: ContainerSize;
}

export function Container({
  as: Tag = "div",
  size = "lg",
  className,
  children,
  ...rest
}: ContainerProps) {
  const classes = [styles.container, styles[size], className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
