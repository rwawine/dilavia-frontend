import React from "react";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input/Input";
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
          <Button
            className={styles.cartPromoLabel}
            onClick={onTogglePromoInput}
            type="button"
            variant="ghost"
          >
            {s.promoToggleLabel}
          </Button>
          {showPromoInput && (
            <div className={styles.cartPromoInputRow}>
              <Input
                id="promo-code"
                label={s.promoInputLabel}
                placeholder={s.promoInputPlaceholder}
                value={promo}
                onChange={onSetPromo}
                error={promoError}
                disabled={promoApplied}
                className={styles.cartPromoInput}
              />
              {promoApplied ? (
                <Button variant="destructive" onClick={onCancelPromo}>
                  {s.promoCancelButton}
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={onApplyPromo}
                  disabled={!promo.trim()}
                >
                  {s.promoApplyButton}
                </Button>
              )}
            </div>
          )}
          {promoApplied && (
            <div className={styles.cartPromoSuccess}>{s.promoSuccessText}</div>
          )}
        </div>
        <div className={styles.cartDivider}></div>
        <Button
          variant="primary"
          fullWidth
          onClick={onCheckout}
          aria-label={s.checkoutButton}
          disabled={totalItemsCount === 0 || loading}
          loading={loading}
        >
          {loading ? s.checkoutButtonLoading : s.checkoutButton}
        </Button>
      </div>
    </aside>
  );
};
