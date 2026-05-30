import React from "react";
import { blocksToPlainText } from "@/services/strapi/blocks";
import { RiTruckLine, RiMapPinLine } from "@remixicon/react";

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
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 lg:gap-10 lg:px-7 xl:gap-12 mt-8 mb-16 w-full">
      <div className="flex flex-col">
        <div className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-2 text-label-sm text-text-sub-600 shadow-custom-input-2 bg-bg-white-0 mb-3 h-7 w-fit rounded-[9px] pr-2.5 pl-1.75 capitalize has-[>.dot]:gap-1 lg:mx-auto">
          <div className="dot flex items-center justify-center before:rounded-full before:bg-current text-primary-base mx-0 size-4 before:size-1.5"></div>
          Доставка
        </div>
        {block.intro ? (
          <p className="text-paragraph-md text-text-sub-600 lg:text-center max-w-2xl lg:mx-auto">
            {blocksToPlainText(block.intro)}
          </p>
        ) : (
          <p className="text-paragraph-md text-text-sub-600 lg:text-center max-w-2xl lg:mx-auto">
            Быстрая доставка мебели <span className="text-label-md text-text-sub-600 lg:flex lg:justify-center">по Минску и всей Беларуси.</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        {block.methods?.map((m: DeliveryMethod, i: number) => {
          const isFirst = i % 2 === 0;
          const tagBg = isFirst ? "bg-feature-lighter" : "bg-highlighted-lighter";
          const tagText = isFirst ? "text-feature-dark" : "text-highlighted-dark";
          const lineBg = isFirst ? "before:bg-feature-base" : "before:bg-highlighted-base";

          const Icon = isFirst ? RiTruckLine : RiMapPinLine;

          return (
            <div key={i} className="border-stroke-soft-200 shadow-regular-xs flex flex-1 flex-col rounded-[28px] border p-8 lg:rounded-[36px] lg:p-6 xl:p-8 2xl:p-10 bg-white">
              <div className={`inline-flex items-center justify-center whitespace-nowrap has-[>.dot]:gap-1.5 ${tagBg} ${tagText} text-label-sm lg:text-paragraph-sm xl:text-label-sm mb-6 h-7 w-fit gap-1.5 rounded-[9px] px-2`}>
                <Icon className={`size-4 ${tagText} mx-0 before:size-4`} />
                {m.name}
              </div>
              <div className="mb-8 flex flex-col gap-1 lg:mb-12 lg:gap-2 2xl:mb-20">
                <div className={`text-title-h3 lg:text-title-h1 text-text-strong-950 relative flex items-center before:absolute before:top-0 before:-left-[33px] before:h-full before:w-0.5 before:content-[''] lg:before:-left-[25px] xl:before:-left-[33px] 2xl:before:-left-[41px] ${lineBg} z-2`}>
                  <Icon className={`size-10 lg:size-12 ${tagText}`} />
                </div>
                <div className="text-label-md text-text-sub-600 mt-2 font-medium">
                  {m.price ?? "Уточняйте"}
                </div>
              </div>
              <div className="text-paragraph-md text-text-soft-400">
                {m.term && <span className="block mb-1 font-medium text-text-strong-950">{m.term}</span>}
                {m.region && <span>{m.region}. </span>}
                {!!m.description && <span className="text-label-md text-text-sub-600">{blocksToPlainText(m.description)}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
