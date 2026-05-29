export const UI_CONFIG = {
    ANIMATION: {
        FAST: 150,
        NORMAL: 300,
        SLOW: 500,
    },
    BREAKPOINTS: {
        MOBILE: 480,
        TABLET: 768,
        DESKTOP: 1024,
        WIDE: 1280,
    },
    PAGINATION: {
        DEFAULT_PAGE_SIZE: 25,
        MAX_PAGE_SIZE: 100,
    },
    CART: {
        MIN_QUANTITY: 1,
        MAX_QUANTITY: 99,
    },
    STORAGE: {
        CART: "ssr-cart",
        FAVORITES: "ssr-favorites",
        CATALOG_SORT: "catalogSort",
    },
    STATUS_LABELS: {
        active: "Активен",
        pending: "Ожидает",
        blocked: "Заблокирован",
    } as const,
} as const;
