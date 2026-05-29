export const APP_CONFIG = {
    name: "Dilavia",
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL || "https://dilavia.by",
    contacts: {
        phone: "+375 (33) 664-18-30",
        phoneSecondary: "+375 (29) 801-92-71",
        email: "infomiagkhikomfort@gmail.com",
        address: "БЕЛАРУСЬ, Г. МИНСК, УЛ. ЖЕЛЕЗНОДОРОЖНАЯ, ДОМ 33А, ОФ. 402, 220089",
        coordinates: {
            lat: 53.882998,
            lng: 27.525697,
        }
    },
    company: {
        name: 'ООО "МЯГКИЙ КОМФОРТ"',
        legalName: 'ООО "МЯГКИЙ КОМФОРТ"',
        unp: "193726382", // Extracted from certificate number context
        certificate: "Свидетельство о регистрации: 193726382",
        registration: "Зарегистрирован в Едином государственном реестре юридических лиц и индивидуальных предпринимателей (ЕГР) 01.12.2023.",
        registrationDate: "01.12.2023",
        registrationAuthority: "Регистрирующий орган Минский городской исполнительный комитет.",
    },
    ui: {
        workingHours: "Работаем ежедневно 24/7",
        copyrightHolder: "ООО МЯГКИЙ КОМФОРТ",
    },
    /**
     * Дефолты доставки для карточки/спеков товара. Единый источник вместо
     * хардкода, зашитого в mapProduct. TODO(cms): когда понадобится управлять
     * этим из админки — брать из checkout-settings.deliveryMethods (там уже есть
     * term/price/region) и пробрасывать в ProductSpecsDrawer; этот конфиг тогда
     * станет фолбэком.
     */
    delivery: {
        available: true,
        cost: "По Республике Беларусь - бесплатно",
        defaultTime: "2-5 дней",
    },
    socials: {
        instagram: "https://instagram.com/dilavia",
        telegram: "https://t.me/dilavia",
    },
    routes: {
        home: "/",
        catalog: "/catalog",
        cart: "/cart",
        fabrics: "/fabrics",
    },
} as const;

export type AppConfig = typeof APP_CONFIG;
