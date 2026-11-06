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
      <div suppressHydrationWarning>
        {!inCart ? (
          <Button.Root variant="primary" mode="filled" className={`${productCardStyles.addToCartButton} w-full`} onClick={onAddToCart}>
            В корзину
          </Button.Root>
        ) : (
          <div className={productCardStyles.inCartActions}>
            <Button.Root variant="primary" mode="filled" className={`${productCardStyles.inCartButton} w-full gap-1`} onClick={onGoToCart}>
              {"В корзине "}
              <NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} />
              {" шт."}
            </Button.Root>
            <div className={productCardStyles.cartCounter}>
              <Button.Root
                variant="neutral"
                mode="ghost"
                className={productCardStyles.counterBtn}
                onClick={onDecrease}
                aria-label="Уменьшить количество"
              >
                −
              </Button.Root>
              <span className={productCardStyles.counterValue}>
                <NumberFlow value={cartQuantity} locales="ru-RU" respectMotionPreference={false} />
              </span>
              <Button.Root
                variant="neutral"
                mode="ghost"
                className={productCardStyles.counterBtn}
                onClick={onIncrease}
                aria-label="Увеличить количество"
              >
                +
              </Button.Root>
            </div>
          </div>
        )}
      </div>
      <Button.Root variant="neutral" mode="stroke" className="w-full !h-[56px] !min-h-[56px] !max-h-[56px]" onClick={onOpenDrawer}>
        Характеристики и описание
      </Button.Root>
    </>
  );
};
