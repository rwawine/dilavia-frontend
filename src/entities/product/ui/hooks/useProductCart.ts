import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Product, Dimension, AdditionalOption } from "@/entities/product";
import { useCartStore } from "@/entities/cart";

export function useProductCart(
    product: Product,
    selectedDimension?: Dimension,
    selectedAdditionalOptions: AdditionalOption[] = []
) {
    const router = useRouter();

    // Select stable actions once
    const addToCart = useCartStore((state) => state.addToCart);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const removeFromCart = useCartStore((state) => state.removeFromCart);

    const [isHydrated, setIsHydrated] = useState(false);

    useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Subscribe ONLY to the specific item quantity
    // transform the result to primitive to avoid object identity issues if getItemQuantity returned an object
    // getItemQuantity returns a number, so it's safe.
    const cartQuantity = useCartStore((state) =>
        state.getItemQuantity(
            product.id,
            selectedDimension?.id,
            selectedAdditionalOptions,
        )
    );

    const inCart = isHydrated && cartQuantity > 0;

    const handleAddToCart = useCallback((): void => {
        addToCart(product, 1, selectedDimension, selectedAdditionalOptions);
    }, [addToCart, product, selectedDimension, selectedAdditionalOptions]);

    const handleIncrease = useCallback((): void => {
        updateQuantity(
            product.id,
            cartQuantity + 1,
            selectedDimension?.id,
            selectedAdditionalOptions,
        );
    }, [updateQuantity, product.id, cartQuantity, selectedDimension?.id, selectedAdditionalOptions]);

    const handleDecrease = useCallback((): void => {
        if (cartQuantity > 1) {
            updateQuantity(
                product.id,
                cartQuantity - 1,
                selectedDimension?.id,
                selectedAdditionalOptions,
            );
        } else {
            removeFromCart(
                product.id,
                selectedDimension?.id,
                selectedAdditionalOptions,
            );
        }
    }, [cartQuantity, updateQuantity, product.id, selectedDimension?.id, selectedAdditionalOptions, removeFromCart]);

    const navigateToCart = useCallback(() => {
        router.push("/cart");
    }, [router]);

    return {
        cartQuantity,
        inCart,
        isHydrated,
        handlers: {
            handleAddToCart,
            handleIncrease,
            handleDecrease,
            navigateToCart,
        }
    };
}
