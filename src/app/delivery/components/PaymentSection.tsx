import React from "react";
import Link from "next/link";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RiWallet3Line, RiBankCardLine, RiBankLine, RiCalendarCheckLine } from "@remixicon/react";
import styles from "../Delivery.module.css";

const getPaymentIcon = (name?: string) => {
  if (!name) return RiWallet3Line;
  const lower = name.toLowerCase();
  if (lower.includes('наличн')) return RiWallet3Line;
  if (lower.includes('карто')) return RiBankCardLine;
  if (lower.includes('безнал') || lower.includes('юр.лиц')) return RiBankLine;
  if (lower.includes('рассроч')) return RiCalendarCheckLine;
  return RiWallet3Line;
};

interface PaymentMethod {
  name?: string;
  partnerBanks?: unknown;
}

interface PaymentBlock {
  intro?: unknown;
  methods?: PaymentMethod[];
}

export function PaymentSection({ block }: { block: PaymentBlock | null }) {
  if (!block) return null;

  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>Оплата</h2>
      {!!block.intro && <p className={styles.lead}>{blocksToPlainText(block.intro)}</p>}

      <ul className={styles.chips}>
        {block.methods?.map((m: PaymentMethod, i: number) => {
          const banks = Array.isArray(m.partnerBanks)
            ? (m.partnerBanks as unknown[])
              .map((b) => (typeof b === "string" ? b : (b as { name?: string } | null)?.name))
              .filter(Boolean)
              .join(", ")
            : "";

          const Icon = getPaymentIcon(m.name);

          return (
            <li key={i} className={styles.chip}>
              <Icon />
              <span>
                {m.name}
                {banks && <small> ({banks})</small>}
              </span>
            </li>
          );
        })}
      </ul>

      <p className={styles.note}>
        Условия, банки и пример расчёта — на странице{" "}
        <Link href="/rassrochka">«Рассрочка и кредит»</Link>.
      </p>
    </section>
  );
}
