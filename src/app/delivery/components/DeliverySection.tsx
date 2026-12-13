import React from "react";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RiTruckLine, RiMapPinLine } from "@remixicon/react";
import styles from "../Delivery.module.css";

interface DeliveryMethod {
  name?: string;
  price?: string;
  term?: string;
  region?: string;
  description?: unknown;
}

interface DeliveryBlock {
  intro?: unknown;
  methods?: DeliveryMethod[];
}

export function DeliverySection({ block }: { block: DeliveryBlock | null }) {
  if (!block) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>Доставка</h2>
      <p className={styles.lead}>
        {block.intro
          ? blocksToPlainText(block.intro)
          : "Быстрая доставка мебели по Минску и всей Беларуси."}
      </p>

      <div className={styles.cards}>
        {block.methods?.map((m: DeliveryMethod, i: number) => {
          const Icon = i % 2 === 0 ? RiTruckLine : RiMapPinLine;
          return (
            <div key={i} className={styles.card}>
              <span className={`${styles.badge} ${styles.badgeIcon}`}>
                <Icon size={15} />
                {m.name}
              </span>
              <div className={styles.price}>{m.price ?? "Уточняйте"}</div>
              <div className={styles.meta}>
                {m.term && <b>{m.term}</b>}
                {m.region && <span>{m.region}. </span>}
                {!!m.description && <span>{blocksToPlainText(m.description)}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
