import React from "react";
import styles from "./PageHeader.module.css";
import { Breadcrumbs } from "../Breadcrumbs/Breadcrumbs";

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: {
    label: string;
    href: string;
  }[];
  className?: string;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  className
}: PageHeaderProps): React.JSX.Element {
  return (
    <div className={`${styles.container} ${className || ""}`}>
      {breadcrumbs && (
        <div className={styles.breadcrumbsWrapper}>
          <Breadcrumbs items={breadcrumbs} className={styles.breadcrumbsList} />
        </div>
      )}
      <h1 className={styles.title}>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
    </div>
  );
}
