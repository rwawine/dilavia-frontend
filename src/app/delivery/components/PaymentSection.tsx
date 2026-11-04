import React from "react";
import Link from "next/link";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RiWallet3Line, RiBankCardLine, RiBankLine, RiCalendarCheckLine } from "@remixicon/react";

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
    <div className="mx-auto flex max-w-7xl flex-col mt-16 mb-8 w-full px-4 md:px-0">
      <div className="mb-6 flex flex-col md:mb-10 md:items-center">
        <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-2 text-label-sm text-text-sub-600 shadow-custom-input-2 bg-bg-white-0 mb-3 h-7 w-fit rounded-[9px] pr-2.5 pl-1.75 capitalize has-[>.dot]:gap-1 md:mx-auto md:mb-4">
          <div className="dot flex items-center justify-center before:rounded-full before:bg-current text-primary-base mx-0 size-4 before:size-1.5"></div>
          Оплата
        </div>
        {!!block.intro && (
          <p className="text-paragraph-md text-text-sub-600 lg:text-center mt-4 max-w-2xl">
            {blocksToPlainText(block.intro)}
          </p>
        )}
      </div>

      <div className="mb-6 flex flex-col items-center justify-center gap-2 md:mb-10 md:flex-row md:flex-wrap md:gap-3">
        {block.methods?.map((m: PaymentMethod, i: number) => {
          const banks = Array.isArray(m.partnerBanks)
            ? (m.partnerBanks as unknown[])
              .map((b) => (typeof b === "string" ? b : (b as { name?: string } | null)?.name))
              .filter(Boolean)
              .join(", ")
            : "";

          const Icon = getPaymentIcon(m.name);

          return (
            <div key={i} className="bg-bg-white-0 border border-stroke-soft-200 shadow-regular-xs flex h-13 w-full items-center rounded-2xl px-5 md:h-14 md:w-fit md:px-6 gap-3">
              <Icon className="size-5 text-text-strong-950" />
              <p className="text-title-h6 lg:text-title-h5 text-text-soft-400 font-[550]">
                <span className="text-text-strong-950">{m.name}</span>
                {banks && ` (${banks})`}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-center text-paragraph-md text-text-sub-600">
        Условия, банки и пример расчёта — на странице{" "}
        <Link href="/rassrochka" className="underline">
          «Рассрочка и кредит»
        </Link>
        .
      </p>
    </div>
  );
}
