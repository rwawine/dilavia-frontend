import React from "react";
import { Button } from "@/shared/ui";
import productCardStyles from "@/entities/product/ui/ProductCard.module.css";
import NumberFlow from "@number-flow/react";

interface ProductActionsProps {
  inCart: boolean;
  cartQuantity: number;
  onAddToCart: () => void;
  onGoToCart: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
  onOpenDrawer: () => void;
}

export const ProductActions = ({
  inCart,
  cartQuantity,
  onAddToCart,
  onGoToCart,
  onIncrease,
  onDecrease,
  onOpenDrawer,
}: ProductActionsProps) => {
  return (
    <>
      <Button variant="outline" fullWidth onClick={onOpenDrawer}>
        Характеристики и описание
      </Button>
      <div suppressHydrationWarning>
        {!inCart ? (
          <Button variant="primary" fullWidth size="lg" onClick={onAddToCart}>
            В корзину
          </Button>
        ) : (
          <div className={productCardStyles.inCartActions}>
            <Button variant="primary" fullWidth size="lg" onClick={onGoToCart}>
              В корзине <NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} /> шт.
            </Button>
            <div className={productCardStyles.cartCounter}>
              <Button
                variant="ghost"
                size="sm"
                className={productCardStyles.counterBtn}
                onClick={onDecrease}
                aria-label="Уменьшить количество"
              >
                −
              </Button>
              <span className={productCardStyles.counterValue}>
                <NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} />
              </span>
              <Button
                variant="ghost"
                size="sm"
                className={productCardStyles.counterBtn}
                onClick={onIncrease}
                aria-label="Увеличить количество"
              >
                +
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
