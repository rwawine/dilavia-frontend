"use client";

import React from "react";
import { Product, Dimension, Material, InstallmentPlan } from "@/entities/product";
import * as Drawer from "@/shared/ui/Drawer/Drawer";

interface ProductSpecsDrawerProps {
  product: Product;
  dimensions: Dimension[];
  isOpen: boolean;
  onClose: () => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const childrenArray = React.Children.toArray(children).filter((child) => {
    if (React.isValidElement(child)) {
      const props = child.props as Record<string, unknown>;
      const value = props.value;
      if (value === undefined || value === null || value === "") {
        return false;
      }
    }
    return !!child;
  });
  
  return (
    <div className="flex flex-col">
      <div
        role="separator"
        className="relative flex w-full items-center bg-bg-weak-50 px-5 py-2 uppercase text-[12px] font-semibold tracking-wider text-text-soft-400"
      >
        {title}
      </div>
      <div className="flex flex-col p-5 gap-4">
        {childrenArray.map((child, index) => (
          <React.Fragment key={index}>
            {child}
            {index < childrenArray.length - 1 && (
              <div className="relative h-0 w-full text-stroke-soft-200" role="separator">
                <div className="absolute left-0 h-px w-full" style={{ background: "linear-gradient(90deg, currentcolor 4px, transparent 4px) 50% 50% / 8px 1px repeat-x" }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-label-sm text-text-sub-600">{label}</span>
      <span className="text-label-sm text-text-strong-950 text-right">{value}</span>
    </div>
  );
}

/**
 * Full-screen drawer showing detailed product specifications
 */
export function ProductSpecsDrawer({
  product,
  dimensions,
  isOpen,
  onClose,
}: ProductSpecsDrawerProps) {
  return (
    <Drawer.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Drawer.Content>
        <Drawer.Header showCloseButton={true}>
          <Drawer.Title className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-label-lg text-text-strong-950">Характеристики и описание</span>
              <span className="text-paragraph-sm text-text-sub-600">Подробная информация о товаре</span>
            </div>
          </Drawer.Title>
        </Drawer.Header>
        
        {/* Full width separator after header */}
        <div role="separator" className="relative flex w-full items-center h-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:-translate-y-1/2 before:bg-stroke-soft-200"></div>

        <Drawer.Body className="flex-1 overflow-y-auto">
          <div className="flex flex-col pb-6">
            {/* Общие характеристики */}
            <Section title="Общие характеристики">
              <Row label="Артикул" value={product.id} />
              <Row label="Модель" value={product.name} />
              <Row label="Гарантия" value={product.warranty} />
              <Row label="Категория" value={product.category?.name} />
              <Row label="Подкатегория" value={product.subcategory?.name} />
              <Row label="Цвет" value={product.color} />
              <Row label="Страна" value={product.country} />
              <Row label="Стиль" value={product.style} />
              <Row label="Конфигурация" value={product.configuration} />
              <Row label="Наполнитель" value={product.filler} />
              <Row label="Ножки" value={product.legs} />
              <Row label="Каркас" value={product.frame} />
              {product.mechanism !== undefined && (
                <Row label="Механизм трансформации" value={product.mechanism ? "Да" : "Нет"} />
              )}
            </Section>

            {/* Размеры */}
            {dimensions && dimensions.length > 0 && (
              <Section title="Размеры">
                {dimensions.map((dim, idx) => (
                  <Row
                    key={idx}
                    label={`${dim.width}x${dim.length}${dim.height ? `x${dim.height}` : ""}${dim.depth ? `x${dim.depth}` : ""} мм`}
                    value={`${dim.price} BYN`}
                  />
                ))}
              </Section>
            )}

            {/* Материалы */}
            {product.materials && product.materials.length > 0 && (
              <Section title="Материалы">
                {product.materials.map((mat: Material, idx: number) => (
                  <Row
                    key={idx}
                    label={mat.name}
                    value={`${mat.type}${mat.color ? `, ${mat.color}` : ""}`}
                  />
                ))}
              </Section>
            )}

            {/* Особенности */}
            {product.features && product.features.length > 0 && (
              <Section title="Особенности">
                {product.features.map((feature, idx) => (
                  <Row key={idx} label={`Особенность ${idx + 1}`} value={feature} />
                ))}
              </Section>
            )}

            {/* Доставка */}
            {product.delivery && (
              <Section title="Доставка">
                <Row label="Доступность" value={product.delivery.available ? "Доступна" : "Недоступна"} />
                <Row label="Стоимость" value={product.delivery.cost} />
                <Row label="Сроки" value={product.delivery.time} />
              </Section>
            )}

            {/* Рассрочка и кредит */}
            {product.installmentPlans && product.installmentPlans.length > 0 && (
              <Section title="Рассрочка и кредит">
                {product.installmentPlans.map((plan: InstallmentPlan, idx: number) => (
                  <Row
                    key={idx}
                    label={plan.bank}
                    value={`Рассрочка: ${plan.installment.durationMonths} мес, ${plan.installment.interest} | Кредит: ${plan.credit.durationMonths} мес, ${plan.credit.interest}`}
                  />
                ))}
              </Section>
            )}
          </div>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  );
}

export default ProductSpecsDrawer;
