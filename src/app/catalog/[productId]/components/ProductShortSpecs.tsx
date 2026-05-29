import React from "react";
import styles from "../ProductDetail.module.css";

interface ProductShortSpecsProps {
  specs: { label: string; value: string | number }[];
}

export const ProductShortSpecs = ({ specs }: ProductShortSpecsProps) => {
  return (
    <div className={styles.shortSpecsBlock}>
      {specs.map((spec, i) => (
        <div key={i} className={styles.shortSpecRow}>
          <span className={styles.shortSpecLabel}>{spec.label}</span>
          <span className={styles.shortSpecValue}>{spec.value}</span>
        </div>
      ))}
    </div>
  );
};
