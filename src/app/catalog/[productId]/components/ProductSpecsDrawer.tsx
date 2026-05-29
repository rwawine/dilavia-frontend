"use client";

import React from "react";
import { Product, Dimension, Material, InstallmentPlan } from "@/entities/product";
import { Button } from "@/shared/ui";
import styles from "../ProductDetail.module.css";

interface ProductSpecsDrawerProps {
  product: Product;
  dimensions: Dimension[];
  isOpen: boolean;
  onClose: () => void;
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
  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.drawerHeader}>
          <span className={styles.drawerTitle}>Характеристики и описание</span>
          <Button
            className={styles.drawerClose}
            onClick={onClose}
            variant="ghost"
            size="sm"
          >
            ×
          </Button>
        </div>
        <div className={styles.drawerContent}>
          {/* Общие характеристики */}
          <div className={styles.drawerSection}>
            <h3>Общие характеристики</h3>
            <div className={styles.drawerRow}>
              <span>Артикул</span>
              <span>{product.id}</span>
            </div>
            <div className={styles.drawerRow}>
              <span>Модель</span>
              <span>{product.name}</span>
            </div>
            {product.warranty && (
              <div className={styles.drawerRow}>
                <span>Гарантия</span>
                <span>{product.warranty}</span>
              </div>
            )}
            {product.category?.name && (
              <div className={styles.drawerRow}>
                <span>Категория</span>
                <span>{product.category.name}</span>
              </div>
            )}
            {product.subcategory?.name && (
              <div className={styles.drawerRow}>
                <span>Подкатегория</span>
                <span>{product.subcategory.name}</span>
              </div>
            )}
            {product.color && (
              <div className={styles.drawerRow}>
                <span>Цвет</span>
                <span>{product.color}</span>
              </div>
            )}
            {product.country && (
              <div className={styles.drawerRow}>
                <span>Страна</span>
                <span>{product.country}</span>
              </div>
            )}
            {product.style && (
              <div className={styles.drawerRow}>
                <span>Стиль</span>
                <span>{product.style}</span>
              </div>
            )}
            {product.configuration && (
              <div className={styles.drawerRow}>
                <span>Конфигурация</span>
                <span>{product.configuration}</span>
              </div>
            )}
            {product.filler && (
              <div className={styles.drawerRow}>
                <span>Наполнитель</span>
                <span>{product.filler}</span>
              </div>
            )}
            {product.legs && (
              <div className={styles.drawerRow}>
                <span>Ножки</span>
                <span>{product.legs}</span>
              </div>
            )}
            {product.frame && (
              <div className={styles.drawerRow}>
                <span>Каркас</span>
                <span>{product.frame}</span>
              </div>
            )}
            {product.mechanism !== undefined && (
              <div className={styles.drawerRow}>
                <span>Механизм трансформации</span>
                <span>{product.mechanism ? "Да" : "Нет"}</span>
              </div>
            )}
          </div>

          {/* Размеры */}
          {dimensions && dimensions.length > 0 && (
            <div className={styles.drawerSection}>
              <h3>Размеры</h3>
              {dimensions.map((dim, idx) => (
                <div key={idx} className={styles.drawerRow}>
                  <span>
                    {dim.width}x{dim.length}
                    {dim.height ? `x${dim.height}` : ""}
                    {dim.depth ? `x${dim.depth}` : ""} мм
                  </span>
                  <span>{dim.price} BYN</span>
                </div>
              ))}
            </div>
          )}

          {/* Материалы */}
          {product.materials && product.materials.length > 0 && (
            <div className={styles.drawerSection}>
              <h3>Материалы</h3>
              {product.materials.map((mat: Material, idx: number) => (
                <div key={idx} className={styles.drawerRow}>
                  <span>{mat.name}</span>
                  <span>
                    {mat.type}
                    {mat.color ? `, ${mat.color}` : ""}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Особенности */}
          {product.features && product.features.length > 0 && (
            <div className={styles.drawerSection}>
              <h3>Особенности</h3>
              {product.features.map((feature, idx) => (
                <div key={idx} className={styles.drawerRow}>
                  <span>Особенность {idx + 1}</span>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          )}

          {/* Доставка */}
          {product.delivery && (
            <div className={styles.drawerSection}>
              <h3>Доставка</h3>
              <div className={styles.drawerRow}>
                <span>Доступность</span>
                <span>
                  {product.delivery.available ? "Доступна" : "Недоступна"}
                </span>
              </div>
              <div className={styles.drawerRow}>
                <span>Стоимость</span>
                <span>{product.delivery.cost}</span>
              </div>
              <div className={styles.drawerRow}>
                <span>Сроки</span>
                <span>{product.delivery.time}</span>
              </div>
            </div>
          )}

          {/* Рассрочка и кредит */}
          {product.installmentPlans && product.installmentPlans.length > 0 && (
            <div className={styles.drawerSection}>
              <h3>Рассрочка и кредит</h3>
              {product.installmentPlans.map((plan: InstallmentPlan, idx: number) => (
                <div key={idx} className={styles.drawerRow}>
                  <span>{plan.bank}</span>
                  <span>
                    Рассрочка: {plan.installment.durationMonths} мес,{" "}
                    {plan.installment.interest},{" "}
                    {plan.installment.additionalFees} | Кредит:{" "}
                    {plan.credit.durationMonths} мес, {plan.credit.interest}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductSpecsDrawer;
