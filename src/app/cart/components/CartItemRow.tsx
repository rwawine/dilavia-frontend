import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/ui/Button";
import { CartItem } from "@/entities/cart";
import { getProductUrl } from "@/lib/catalog/product-url";
import { AdditionalOption } from "@/entities/product";
import styles from "../page.module.css";
import NumberFlow from "@number-flow/react";

interface CartItemRowProps {
  item: CartItem;
  onQuantityChange: (
    productId: string,
    dimensionId: string | undefined,
    newQuantity: number,
    additionalOptions?: AdditionalOption[],
  ) => void;
  onRemove: (
    productId: string,
    dimensionId: string | undefined,
    additionalOptions?: AdditionalOption[],
  ) => void;
}

export const CartItemRow = ({
  item,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) => {
  const router = useRouter();

  const handleRowClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Не переходим, если клик был по интерактивным элементам (включая кастомные dropdown/select)
    if ((e.target as HTMLElement).closest("button, a, input, select, [role='button'], [role='combobox'], [role='listbox']")) {
      return;
    }
    router.push(getProductUrl(item.product));
  };

  return (
    <div 
      className={styles.cartProductRow} 
      onClick={handleRowClick}
      style={{ cursor: "pointer" }}
    >
      <Link
        href={getProductUrl(item.product)}
        className={styles.cartProductImage}
      >
        <Image
          src={item.product.images?.[0] || "/public/images/no-image.png"}
          alt={item.product.name}
          width={160}
          height={160}
          quality={85}
          className={styles.cartProductImageImg}
          style={{ objectFit: "cover" }}
        />
      </Link>
      <div className={styles.cartProductInfo}>
        <div className={styles.cartProductHeader}>
          <Link
            href={getProductUrl(item.product)}
            className={styles.cartProductName}
          >
            {item.product.name}
          </Link>
        </div>
        <div className={styles.cartProductPriceRow}>
          <span className={styles.cartProductPrice}>
            от{" "}
            <NumberFlow
              value={
                item.selectedDimension?.price ||
                item.product.price?.current ||
                0
              }
              format={{ style: "decimal", useGrouping: true }}
              locales="ru-RU"
              respectMotionPreference={false}
            />{" "}
            BYN
          </span>
          {item.product.price?.old && (
            <span className={styles.cartProductOldPrice}>
              <NumberFlow
                value={item.product.price.old}
                format={{ style: "decimal", useGrouping: true }}
                locales="ru-RU"
                respectMotionPreference={false}
              />{" "}
              BYN
            </span>
          )}
        </div>
        {item.selectedDimension && (
          <div className={styles.cartProductParam}>
            <span>Размеры: </span>
            <span className={styles.cartProductValue}>
              {item.selectedDimension.width}см × {item.selectedDimension.length}
              см
              {item.selectedDimension.height
                ? ` × ${item.selectedDimension.height}см`
                : ""}
            </span>
          </div>
        )}
        {item.selectedAdditionalOptions &&
          item.selectedAdditionalOptions.length > 0 && (
            <div className={styles.cartProductParam}>
              <span>Доп. опции: </span>
              <span className={styles.cartProductValue}>
                {item.selectedAdditionalOptions
                  .map((opt: AdditionalOption) => `${opt.name}`)
                  .join(", ")}
              </span>
            </div>
          )}
      </div>
      <div className={styles.cartProductCounter}>
        <div className={styles.cartCounterBox}>
          <Button.Root
            variant="neutral"
            mode="ghost"
            onClick={() =>
              onQuantityChange(
                item.product.id,
                item.selectedDimension?.id,
                item.quantity - 1,
                item.selectedAdditionalOptions,
              )
            }
            disabled={item.quantity <= 1}
            aria-label="Уменьшить количество"
            className={styles.counterBtn}
          >
            −
          </Button.Root>
          <span className={styles.counterValue}>
            <NumberFlow value={item.quantity} locales="ru-RU" respectMotionPreference={false} />
          </span>
          <Button.Root
            variant="neutral"
            mode="ghost"
            onClick={() =>
              onQuantityChange(
                item.product.id,
                item.selectedDimension?.id,
                item.quantity + 1,
                item.selectedAdditionalOptions,
              )
            }
            disabled={item.quantity >= 99}
            aria-label="Увеличить количество"
            className={styles.counterBtn}
          >
            +
          </Button.Root>
        </div>
        <Button.Root
          variant="error"
          mode="lighter"
          size="none"
          onClick={() =>
            onRemove(
              item.product.id,
              item.selectedDimension?.id,
              item.selectedAdditionalOptions,
            )
          }
          className={styles.cartRemoveBtn}
          aria-label="Удалить товар из корзины"
          style={{ marginTop: "14px" }}
        >
          Удалить <span className={styles.cartRemoveIcon}>×</span>
        </Button.Root>
      </div>
    </div>
  );
};
