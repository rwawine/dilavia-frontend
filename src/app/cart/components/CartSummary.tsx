import React from "react";
import { Input, Button } from "@/shared/ui";
import styles from "../page.module.css";
import NumberFlow from "@number-flow/react";
import { useCartStrings } from "@/app/providers/UiStringsProvider";

interface CartSummaryProps {
  totalItemsCount: number;
  totalWithDiscount: number;
  totalPrice: number;
  discount: number;
  promo: string;
  showPromoInput: boolean;
  promoApplied: boolean;
  promoError: string;
  loading: boolean;
  onSetPromo: (val: string) => void;
  onTogglePromoInput: () => void;
  onApplyPromo: () => void;
  onCancelPromo: () => void;
  onCheckout: () => void;
}

export const CartSummary = ({
  totalItemsCount,
  totalWithDiscount,
  totalPrice,
  discount,
  promo,
  showPromoInput,
  promoApplied,
  promoError,
  loading,
  onSetPromo,
  onTogglePromoInput,
  onApplyPromo,
  onCancelPromo,
  onCheckout,
}: CartSummaryProps) => {
  const s = useCartStrings();
  return (
    <aside className={styles.cartSummarySection}>
      <div className={styles.cartSummaryBox}>
        <h2 className={styles.cartSummaryTitle}>{s.summaryTitle}</h2>
        <div className={styles.cartSummaryRow}>
          <span>{s.summaryItemsLabel}</span>
          <span>
            <NumberFlow
              value={totalItemsCount}
              suffix={` ${s.summaryItemsSuffix}`}
              locales="ru-RU"
              respectMotionPreference={false}
            />
          </span>
        </div>
        <div className={styles.cartDivider}></div>
        <div className={styles.cartSummaryTotalLabel}>{s.summaryTotalLabel}</div>
        <div className={styles.cartSummaryTotalValue}>
          {s.summaryTotalPrefix ? `${s.summaryTotalPrefix} ` : ""}
          <NumberFlow
            value={discount > 0 ? totalWithDiscount : totalPrice}
            locales="ru-RU"
            format={{ style: "decimal", useGrouping: true }}
            respectMotionPreference={false}
          />{" "}
          {s.currency}
        </div>
        {discount > 0 && (
          <div className={styles.cartSummaryDiscount}>
            {s.summaryDiscountLabel} -
            <NumberFlow
              value={discount}
              locales="ru-RU"
              format={{ style: "decimal", useGrouping: true }}
              respectMotionPreference={false}
            />{" "}
            {s.currency}
          </div>
        )}
        <div className={styles.cartDivider}></div>
        <div className={styles.cartPromoBlock}>
          <Button.Root
            onClick={onTogglePromoInput}
            type="button"
            variant="neutral"
            mode="ghost"
            className="w-full"
          >
            {s.promoToggleLabel}
          </Button.Root>
          {showPromoInput && (
            <>
              <div className={styles.cartPromoInputRow}>
                <Input.Root hasError={!!promoError} className={styles.cartPromoInput}>
                  <Input.Wrapper>
                    <Input.Input
                      id="promo-code"
                      name="promo-code"
                      placeholder={s.promoInputPlaceholder}
                      aria-label={s.promoInputLabel}
                      value={promo}
                      onChange={(e) => onSetPromo(e.target.value)}
                      disabled={promoApplied}
                      aria-invalid={!!promoError}
                    />
                  </Input.Wrapper>
                </Input.Root>
                {promoApplied ? (
                  <Button.Root variant="error" onClick={onCancelPromo} className="!h-12">
                    {s.promoCancelButton}
                  </Button.Root>
                ) : (
                  <Button.Root
                    variant="neutral"
                    mode="lighter"
                    onClick={onApplyPromo}
                    disabled={!promo.trim()}
                    className="!h-12"
                  >
                    {s.promoApplyButton}
                  </Button.Root>
                )}
              </div>
            </>
          )}
          {promoApplied && (
            <div className={styles.cartPromoSuccess}>{s.promoSuccessText}</div>
          )}
        </div>
        <div className={styles.cartDivider}></div>
        <Button.Root
          variant="primary"
          mode="filled"
          className="w-full"
          onClick={onCheckout}
          aria-label={s.checkoutButton}
          disabled={totalItemsCount === 0 || loading}
        >
          {loading ? s.checkoutButtonLoading : s.checkoutButton}
        </Button.Root>
      </div>
    </aside>
  );
};
