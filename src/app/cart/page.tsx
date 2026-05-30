"use client";

import { useCartPage } from "./hooks/useCartPage";
import styles from "./page.module.css";
import type { CartItem } from "@/entities/cart";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Breadcrumbs } from "@/shared/ui/Breadcrumbs/Breadcrumbs";
import { CheckoutForm, OrderSuccess } from "@/features/checkout";
import { AlertDialog, Button } from "@/shared/ui";
import { CartItemRow } from "./components/CartItemRow";
import { CartSummary } from "./components/CartSummary";
import { CartLoadingState } from "./components/CartLoadingState";
import { CartEmptyState } from "./components/CartEmptyState";
import NumberFlow from "@number-flow/react";
import { useCartStrings } from "@/app/providers/UiStringsProvider";

// Google Analytics type declaration
declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

export default function CartPage() {
  const { state, refs, actions } = useCartPage();
  const s = useCartStrings();

  if (!state.isHydrated) {
    return <CartLoadingState />;
  }

  if (state.orderSubmitted) {
    return (
      <div className={styles.container}>
        <PageHeader
          breadcrumbs={[
            { label: s.breadcrumbHome, href: "/" },
            { label: s.breadcrumbCart, href: "/cart" },
            { label: s.breadcrumbOrderPlaced, href: "" },
          ]}
          title=""
        />
        <OrderSuccess
          orderId={state.orderId}
          totalAmount={state.orderTotal}
          items={state.orderItems}
          onReset={actions.handleResetOrder}
        />
      </div>
    );
  }

  if (state.totalItems === 0) {
    return <CartEmptyState />;
  }

  return (
    <div className={styles.container}>
      <PageHeader
        breadcrumbs={[
          { label: s.breadcrumbHome, href: "/" },
          { label: s.breadcrumbCart, href: "/cart" },
        ]}
        title={s.title}
      />
      <div className={styles.cartGrid}>
        <div className={styles.cartItemsSection}>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "10px",
            }}
          >
            <Button.Root variant="error" onClick={actions.handleClearCart}>
              {s.clearCartButton} {state.totalItems > 0 && <>(<NumberFlow value={state.totalItems} locales="ru-RU" respectMotionPreference={false} />)</>}
            </Button.Root>
          </div>
          {/* Товары */}
          {state.items?.map((item: CartItem, index: number) => (
            <CartItemRow
              key={`${item.product.id}-${item.selectedDimension?.id || "default"}-${index}`}
              item={item}
              onQuantityChange={actions.handleQuantityChange}
              onRemove={actions.handleRemoveItem}
            />
          ))}


          <CheckoutForm
            ref={refs.formRef}
            onOrderSuccess={actions.handleOrderSuccess}
            onValidationError={actions.handleValidationError}
          />
        </div>

        <CartSummary
          totalItemsCount={state.totalItems}
          totalWithDiscount={state.totalWithDiscount}
          totalPrice={state.totalPrice}
          discount={state.discount}
          promo={state.promo}
          showPromoInput={state.showPromoInput}
          promoApplied={state.promoApplied}
          promoError={state.promoError}
          loading={state.loading}
          onSetPromo={actions.setPromo}
          onTogglePromoInput={actions.togglePromoInput}
          onApplyPromo={actions.handlePromoApply}
          onCancelPromo={actions.cancelPromo}
          onCheckout={actions.handleCheckout}
        />
      </div>
      <AlertDialog
        open={state.showClearCartDialog}
        onOpenChange={actions.setShowClearCartDialog}
        title={s.clearDialogTitle}
        description={s.clearDialogDescription}
        cancelLabel={s.clearDialogCancel}
        confirmLabel={s.clearDialogConfirm}
        onCancel={() => actions.setShowClearCartDialog(false)}
        onConfirm={actions.confirmClearCart}
        variant="destructive"
      />
    </div>
  );
}
