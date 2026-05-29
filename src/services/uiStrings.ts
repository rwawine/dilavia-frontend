/**
 * Все UI-строки сайта приходят из Strapi Single Type `ui-strings`.
 * Падение CMS не должно ломать сайт — отдаём встроенный fallback.
 */

import { getSafe } from "@/lib/strapi/client";
import { REVALIDATE } from "@/shared/config/revalidate";

export interface CommonStrings {
  currency: string;
  pricePrefix: string;
  unitPiece: string;
  unitCm: string;
  buttonBack: string;
  buttonHome: string;
  buttonCatalog: string;
  buttonCancel: string;
  buttonConfirm: string;
  loading: string;
}

export interface HeaderStrings {
  mobileMenuTitle: string;
  mobileMenuCloseLabel: string;
  mobileWorkingHoursHint: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  cartAriaLabel: string;
  favoritesAriaLabel: string;
  homeLinkLabel: string;
  catalogLinkLabel: string;
  catalogLinkTitle: string;
  homeLinkTitle: string;
  megaMenuSelectLabel: string;
  phoneCallTitle: string;
  phoneCallMtsTitle: string;
  phonesWorkingHoursHint: string;
  favoritesLinkTitle: string;
  cartLinkTitle: string;
}

export interface CartStrings {
  title: string;
  breadcrumbHome: string;
  breadcrumbCart: string;
  breadcrumbOrderPlaced: string;
  summaryTitle: string;
  summaryItemsLabel: string;
  summaryItemsSuffix: string;
  summaryTotalLabel: string;
  summaryTotalPrefix: string;
  currency: string;
  summaryDiscountLabel: string;
  promoToggleLabel: string;
  promoInputLabel: string;
  promoInputPlaceholder: string;
  promoApplyButton: string;
  promoCancelButton: string;
  promoSuccessText: string;
  promoToastSuccess: string;
  promoToastSuccessWithDiscount: string;
  promoToastCancelled: string;
  promoToastInvalid: string;
  checkoutButton: string;
  checkoutButtonLoading: string;
  clearCartButton: string;
  clearDialogTitle: string;
  clearDialogDescription: string;
  clearDialogConfirm: string;
  clearDialogCancel: string;
  emptyTitle: string;
  emptySubtitle: string;
  emptyCatalogButton: string;
  loadingTitle: string;
}

export interface CheckoutStrings {
  formTitle: string;
  submitSuccessMessage: string;
  submitErrorMessage: string;
  submitTimeoutMessage: string;
  submitNetworkErrorMessage: string;
  validationPhone: string;
  validationPhoneDigits: string;
  validationName: string;
  validationEmail: string;
  validationEmailFormat: string;
  validationAddress: string;
  successTitle: string;
  successSubtitle: string;
  successOrderIdLabel: string;
  successTotalLabel: string;
  successItemsTitle: string;
  successItemSizeLabel: string;
  successItemOptionsLabel: string;
  successItemQuantityLabel: string;
  successCallbackMessage: string;
  successContinueButton: string;
  successHomeButton: string;
}

export interface CatalogStrings {
  title: string;
  breadcrumbHome: string;
  breadcrumbCatalog: string;
  filtersTitle: string;
  filterPriceLabel: string;
  filterCategoryLabel: string;
  filterMaterialLabel: string;
  filterResetButton: string;
  filterApplyButton: string;
  sortLabel: string;
  sortPopular: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortNewest: string;
  emptyMessage: string;
  productsCountSuffix: string;
  showFiltersButton: string;
  hideFiltersButton: string;
}

export interface ProductCardStrings {
  addToCart: string;
  inCart: string;
  buyNow: string;
  moreDetails: string;
  outOfStock: string;
  newBadge: string;
  saleBadge: string;
  hitBadge: string;
  favoriteAdd: string;
  favoriteRemove: string;
  ratingLabel: string;
  reviewsCountLabel: string;
  fromPricePrefix: string;
  oldPriceLabel: string;
  selectDimension: string;
  selectMaterial: string;
}

export interface PopularProductStrings {
  defaultTitle: string;
  defaultDescription: string;
  popularFallbackTitle: string;
  emptyMessage: string;
  prevLabel: string;
  nextLabel: string;
}

export interface FavoritesStrings {
  title: string;
  breadcrumbHome: string;
  breadcrumbFavorites: string;
  emptyTitle: string;
  emptySubtitle: string;
  emptyCatalogButton: string;
  clearButton: string;
  clearAriaLabel: string;
  clearDialogTitle: string;
  clearDialogDescription: string;
  clearDialogConfirm: string;
  clearDialogCancel: string;
  countOne: string;
  countFew: string;
  countMany: string;
  addedToast: string;
  removedToast: string;
}

export interface ReviewsStrings {
  formTitle: string;
  nameLabel: string;
  commentLabel: string;
  ratingLabel: string;
  submitButton: string;
  submittingButton: string;
  listTitle: string;
  emptyText: string;
  showAllPrefix: string;
  recentTimeFallback: string;
  submitError: string;
  validationName: string;
  validationNameShort: string;
  validationNameLong: string;
  validationNameLinks: string;
  validationNameChars: string;
  validationComment: string;
  validationCommentShort: string;
  validationCommentLong: string;
  validationCommentLinks: string;
  validationRating: string;
  yandexIframeTitle: string;
}

export interface ContactFormStrings {
  defaultTitle: string;
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  topicLabel: string;
  topicPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitButton: string;
  submittingButton: string;
  validationFormGeneric: string;
  validationNameRequired: string;
  validationNameMin: string;
  validationNameChars: string;
  validationEmailRequired: string;
  validationEmailFormat: string;
  validationPhoneRequired: string;
  validationPhoneFormat: string;
  validationMessageRequired: string;
  validationMessageMin: string;
  validationMessageMax: string;
  validationTopicRequired: string;
  topicCooperation: string;
  topicOrderQuestion: string;
  topicProductQuestion: string;
  topicOther: string;
}

export type BenefitIconKey = "clock" | "shield" | "star" | "ruler" | "doc" | "house";
export interface BenefitItem {
  title: string;
  description?: string;
  iconKey?: BenefitIconKey;
}
export interface BenefitsStrings {
  items: BenefitItem[];
}

export type DesignerIconKey = "partner" | "comfort" | "support" | "match";
export interface DesignerFeature {
  title: string;
  description?: string;
  iconKey?: DesignerIconKey;
}
export interface DesignersStrings {
  title: string;
  description: string;
  ctaButton: string;
  modalTitle: string;
  modalSubmitButton: string;
  features: DesignerFeature[];
}

export interface FaqStrings {
  defaultTitle: string;
}

export interface BlogStrings {
  listTitle: string;
  latestTitle: string;
  readMore: string;
  allArticlesLink: string;
  minutesSuffix: string;
  emptyMessage: string;
  emptyTitle: string;
  emptyTextPreparing: string;
  emptyTextLoadFailed: string;
  emptyIcon: string;
  breadcrumbHome: string;
  breadcrumbBlog: string;
}

export interface NotFoundStrings {
  code: string;
  title: string;
  description: string;
  backButton: string;
  homeButton: string;
  breadcrumbHome: string;
  breadcrumb404: string;
}

export interface UiStrings {
  common: CommonStrings;
  header: HeaderStrings;
  cart: CartStrings;
  checkout: CheckoutStrings;
  catalog: CatalogStrings;
  productCard: ProductCardStrings;
  popularProduct: PopularProductStrings;
  favorites: FavoritesStrings;
  reviews: ReviewsStrings;
  contactForm: ContactFormStrings;
  benefits: BenefitsStrings;
  designers: DesignersStrings;
  faq: FaqStrings;
  blog: BlogStrings;
  notFound: NotFoundStrings;
}

export const uiStringsFallback: UiStrings = {
  common: {
    currency: "BYN",
    pricePrefix: "от",
    unitPiece: "шт.",
    unitCm: "см",
    buttonBack: "Назад",
    buttonHome: "На главную",
    buttonCatalog: "Перейти в каталог",
    buttonCancel: "Отмена",
    buttonConfirm: "Подтвердить",
    loading: "Загрузка...",
  },
  header: {
    mobileMenuTitle: "Меню",
    mobileMenuCloseLabel: "Закрыть меню",
    mobileWorkingHoursHint: "Звоните нам с 08:00 до 20:00 без выходных",
    searchPlaceholder: "Поиск товаров...",
    searchAriaLabel: "Поиск",
    cartAriaLabel: "Корзина",
    favoritesAriaLabel: "Избранное",
    homeLinkLabel: "Главная",
    catalogLinkLabel: "Каталог",
    catalogLinkTitle: "Перейти в каталог товаров",
    homeLinkTitle: "Перейти на главную страницу",
    megaMenuSelectLabel: "Выбрать",
    phoneCallTitle: "Позвонить по номеру",
    phoneCallMtsTitle: "Позвонить по номеру МТС",
    phonesWorkingHoursHint: "Звоните нам с 08:00 до 20:00 без выходных",
    favoritesLinkTitle: "Перейти в избранное",
    cartLinkTitle: "Перейти в корзину",
  },
  cart: {
    title: "Корзина",
    breadcrumbHome: "Главная",
    breadcrumbCart: "Корзина",
    breadcrumbOrderPlaced: "Заказ оформлен",
    summaryTitle: "Ваша корзина",
    summaryItemsLabel: "Кол-во товаров",
    summaryItemsSuffix: "шт.",
    summaryTotalLabel: "Итого",
    summaryTotalPrefix: "от",
    currency: "BYN",
    summaryDiscountLabel: "Скидка по промокоду:",
    promoToggleLabel: "У меня есть промокод",
    promoInputLabel: "Промокод",
    promoInputPlaceholder: "Введите промокод",
    promoApplyButton: "Применить",
    promoCancelButton: "Отменить",
    promoSuccessText: "Промокод применён!",
    promoToastSuccess: "Промокод применён.",
    promoToastSuccessWithDiscount: "Промокод применён. Скидка: {discount} {currency}",
    promoToastCancelled: "Промокод отменён",
    promoToastInvalid: "Промокод недействителен",
    checkoutButton: "Оформить заказ",
    checkoutButtonLoading: "Оформляем заказ...",
    clearCartButton: "Очистить корзину",
    clearDialogTitle: "Очистка корзины",
    clearDialogDescription:
      "Вы уверены, что хотите очистить корзину? Это действие нельзя отменить.",
    clearDialogConfirm: "Очистить",
    clearDialogCancel: "Отмена",
    emptyTitle: "В вашей корзине пока нет товаров",
    emptySubtitle: "Попробуйте поискать интересующие вас товары в каталоге.",
    emptyCatalogButton: "Перейти в каталог",
    loadingTitle: "Загрузка корзины...",
  },
  checkout: {
    formTitle: "Оформление заказа",
    submitSuccessMessage: "Заказ успешно отправлен! Мы свяжемся с вами в ближайшее время.",
    submitErrorMessage: "Произошла ошибка при отправке заказа. Попробуйте ещё раз.",
    submitTimeoutMessage: "Превышено время ожидания. Проверьте интернет и попробуйте ещё раз.",
    submitNetworkErrorMessage:
      "Произошла ошибка при отправке заказа. Проверьте подключение к интернету и попробуйте ещё раз.",
    validationPhone: "Введите корректный телефон",
    validationPhoneDigits: "Введите 9 цифр номера",
    validationName: "Введите имя",
    validationEmail: "Введите корректный email",
    validationEmailFormat: "Некорректный формат почты",
    validationAddress: "Введите адрес",
    successTitle: "Заказ успешно оформлен!",
    successSubtitle: "Спасибо за ваш выбор. Мы начали обработку вашего заказа.",
    successOrderIdLabel: "Номер заказа:",
    successTotalLabel: "Сумма к оплате:",
    successItemsTitle: "Состав заказа:",
    successItemSizeLabel: "Размеры:",
    successItemOptionsLabel: "Доп. опции:",
    successItemQuantityLabel: "Количество:",
    successCallbackMessage:
      "Наш менеджер свяжется с вами для подтверждения заказа и уточнения деталей доставки в течение 15–60 минут.",
    successContinueButton: "Продолжить покупки",
    successHomeButton: "На главную",
  },
  catalog: {
    title: "Каталог",
    breadcrumbHome: "Главная",
    breadcrumbCatalog: "Каталог",
    filtersTitle: "Фильтры",
    filterPriceLabel: "Цена",
    filterCategoryLabel: "Категория",
    filterMaterialLabel: "Материал",
    filterResetButton: "Сбросить фильтры",
    filterApplyButton: "Применить",
    sortLabel: "Сортировка:",
    sortPopular: "По популярности",
    sortPriceAsc: "Сначала дешёвые",
    sortPriceDesc: "Сначала дорогие",
    sortNewest: "Сначала новые",
    emptyMessage: "По выбранным фильтрам ничего не найдено.",
    productsCountSuffix: "товаров",
    showFiltersButton: "Фильтры",
    hideFiltersButton: "Скрыть фильтры",
  },
  productCard: {
    addToCart: "В корзину",
    inCart: "В корзине",
    buyNow: "Купить",
    moreDetails: "Подробнее",
    outOfStock: "Нет в наличии",
    newBadge: "Новинка",
    saleBadge: "Скидка",
    hitBadge: "Хит",
    favoriteAdd: "В избранное",
    favoriteRemove: "Убрать из избранного",
    ratingLabel: "Рейтинг",
    reviewsCountLabel: "отзывов",
    fromPricePrefix: "от",
    oldPriceLabel: "Старая цена",
    selectDimension: "Выберите размер",
    selectMaterial: "Выберите материал",
  },
  popularProduct: {
    defaultTitle: "Диваны в Минске",
    defaultDescription:
      "В интернет-магазине Dilavia.by представлены только тщательно отобранные модели диванов, мягкой мебели. Каждая модель из нашего интернет каталога – это воплощение отличного дизайна.",
    popularFallbackTitle: "Популярные товары",
    emptyMessage: "Нет популярных товаров",
    prevLabel: "Назад",
    nextLabel: "Вперёд",
  },
  favorites: {
    title: "Избранное",
    breadcrumbHome: "Главная",
    breadcrumbFavorites: "Избранное",
    emptyTitle: "В избранном пока нет товаров",
    emptySubtitle: "Добавьте товары в избранное, чтобы сохранить их для покупки позже",
    emptyCatalogButton: "Перейти в каталог",
    clearButton: "Очистить избранное",
    clearAriaLabel: "Очистить избранное",
    clearDialogTitle: "Очистка избранного",
    clearDialogDescription:
      "Вы уверены, что хотите очистить список избранного? Это действие нельзя отменить.",
    clearDialogConfirm: "Очистить",
    clearDialogCancel: "Отмена",
    countOne: "товар",
    countFew: "товара",
    countMany: "товаров",
    addedToast: "Добавлено в избранное",
    removedToast: "Убрано из избранного",
  },
  reviews: {
    formTitle: "Оставьте отзыв",
    nameLabel: "Ваше имя",
    commentLabel: "Ваш отзыв",
    ratingLabel: "Ваша оценка:",
    submitButton: "Отправить",
    submittingButton: "Отправка...",
    listTitle: "Отзывы",
    emptyText: "Отзывов пока нет. Будьте первым!",
    showAllPrefix: "Смотреть все отзывы",
    recentTimeFallback: "Недавно",
    submitError: "Ошибка при отправке. Попробуйте ещё раз.",
    validationName: "Введите имя",
    validationNameShort: "Имя слишком короткое",
    validationNameLong: "Имя слишком длинное",
    validationNameLinks: "Имя не должно содержать ссылок",
    validationNameChars: "Имя содержит недопустимые символы",
    validationComment: "Введите отзыв",
    validationCommentShort: "Отзыв слишком короткий (минимум 10 символов)",
    validationCommentLong: "Отзыв слишком длинный (максимум 500 символов)",
    validationCommentLinks: "Отзыв не должен содержать ссылок",
    validationRating: "Поставьте оценку",
    yandexIframeTitle: "Отзывы с Яндекс.Карт",
  },
  contactForm: {
    defaultTitle: "Форма обратной связи",
    nameLabel: "Имя",
    emailLabel: "Email",
    phoneLabel: "Телефон",
    topicLabel: "Тема обращения",
    topicPlaceholder: "Выберите тему",
    messageLabel: "Сообщение",
    messagePlaceholder: "Введите ваше сообщение",
    submitButton: "Отправить сообщение",
    submittingButton: "Отправка...",
    validationFormGeneric: "Ошибка валидации формы",
    validationNameRequired: "Имя обязательно для заполнения",
    validationNameMin: "Имя должно содержать минимум 2 символа",
    validationNameChars: "Имя может содержать только буквы, пробелы и дефисы",
    validationEmailRequired: "Email обязателен для заполнения",
    validationEmailFormat: "Введите корректный email",
    validationPhoneRequired: "Телефон обязателен для заполнения",
    validationPhoneFormat:
      "Введите корректный номер телефона (+375 для Беларуси, +7 для России)",
    validationMessageRequired: "Сообщение обязательно для заполнения",
    validationMessageMin: "Сообщение должно содержать минимум 10 символов",
    validationMessageMax: "Сообщение не должно превышать 500 символов",
    validationTopicRequired: "Выберите тему обращения",
    topicCooperation: "Сотрудничество",
    topicOrderQuestion: "Вопрос по заказу",
    topicProductQuestion: "Вопрос по товару",
    topicOther: "Другое",
  },
  benefits: {
    items: [
      {
        iconKey: "clock",
        title: "Быстро реализуем проекты",
        description:
          "Изготовление до 35 рабочих дней с момента запуска заказа на производстве. Работаем по строгим стандартам качества на каждом этапе: от выбора материалов до установки мебели",
      },
      {
        iconKey: "shield",
        title: "Даем гарантию на изделия 18 месяцев",
        description:
          "Наша мебель отличается высокой прочностью и долговечностью. Мы уверены в качестве своей продукции.",
      },
      {
        iconKey: "star",
        title: "Предлагаем лучшие материалы",
        description:
          "Для каждого проекта мы тщательно выбираем подходящий материал под ваш бюджет, функциональные задачи и ваши требования к конечному результату",
      },
      {
        iconKey: "ruler",
        title: "Изготавливаем мебель нестандартных размеров",
        description:
          "Многие магазины мебели предлагают стандартные решения, которые могут не соответствовать вашим потребностям. Мы создаем индивидуальную мебель с учетом вашего роста и особенностей планировки",
      },
      {
        iconKey: "doc",
        title: "Работаем по договору и техническому заданию",
        description:
          "Строго придерживаемся условий договора и технического задания, что помогает нам организовать эффективную реализацию проекта и соответствовать вашим ожиданиям",
      },
      {
        iconKey: "house",
        title: "Приглашаем в шоурум для знакомства с образцами",
        description:
          "В нашем шоуруме при демонстрации тканей мы используем реальные образцы. Это позволяет увидеть цвет вживую, оценить материала и почувствовать фактуру будущего изделия на вашем диване.",
      },
    ],
  },
  designers: {
    title: "Сотрудничество с дизайнерами",
    description:
      "Мы предлагаем дизайнерам выгодные условия сотрудничества и бонусную программу",
    ctaButton: "Обсудить проект",
    modalTitle: "Обсудить проект",
    modalSubmitButton: "Отправить заявку",
    features: [
      {
        iconKey: "partner",
        title: "Надежный партнер",
        description:
          "Уже 15 лет мы реализуем проекты с высокой надежностью. Вы сможете реализовать с нами любой элемент мебели - своего проекта.",
      },
      {
        iconKey: "comfort",
        title: "Комфортные условия",
        description:
          "Гарантируем соблюдение сроков, высокие стандарты качества, широкий выбор материалов и постоянное присутствие на связи 😉",
      },
      {
        iconKey: "support",
        title: "Техническая поддержка",
        description:
          "Наша команда окажет поддержку по техническим вопросам проектирования мебели и ремонта.",
      },
      {
        iconKey: "match",
        title: "Полное соответствие",
        description:
          "При реализации проекта мы учтем все нюансы и изготовим мебель с исключительным соответствием вашим чертежам.",
      },
    ],
  },
  faq: {
    defaultTitle: "Часто задаваемые вопросы",
  },
  blog: {
    listTitle: "Блог",
    latestTitle: "Последние статьи",
    readMore: "Читать далее",
    allArticlesLink: "Все статьи",
    minutesSuffix: "мин. чтения",
    emptyMessage: "Статей пока нет.",
    emptyTitle: "Наш блог только начал работать",
    emptyTextPreparing:
      "Мы уже готовим для вас самые интересные материалы. Совсем скоро здесь появятся советы по подбору диванов и кроватей, обзоры трендов и секреты уютного дома. Заходите чуть позже!",
    emptyTextLoadFailed:
      "В данный момент мы не смогли загрузить статьи. Попробуйте обновить страницу позже.",
    emptyIcon: "✨",
    breadcrumbHome: "Главная",
    breadcrumbBlog: "Блог",
  },
  notFound: {
    code: "404",
    title: "Страница не найдена",
    description:
      "К сожалению, запрашиваемая страница не существует или была перемещена.",
    backButton: "Назад",
    homeButton: "На главную",
    breadcrumbHome: "Главная",
    breadcrumb404: "404",
  },
};

// Глубокая популяция всех вложенных компонентов. Для repeatable компонент-полей
// внутри секций (benefits.items, designers.features) — populate=deep через [populate].
const TOP_LEVEL = [
  "common",
  "header",
  "cart",
  "checkout",
  "catalog",
  "productCard",
  "popularProduct",
  "favorites",
  "reviews",
  "contactForm",
  "faq",
  "blog",
  "notFound",
];
const POPULATE = [
  ...TOP_LEVEL.map((k) => `populate[${k}]=true`),
  "populate[benefits][populate][items]=true",
  "populate[designers][populate][features]=true",
].join("&");

function mergeDeep<T>(fallback: T, override: Partial<T> | null | undefined): T {
  if (!override) return fallback;
  const result: Record<string, unknown> = { ...(fallback as Record<string, unknown>) };
  for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
    if (Array.isArray(v)) {
      if (v.length > 0) result[k] = v;
    } else if (v && typeof v === "object") {
      result[k] = mergeDeep(
        (fallback as Record<string, unknown>)[k] ?? {},
        v as Record<string, unknown>,
      );
    } else if (v !== null && v !== undefined && v !== "") {
      result[k] = v;
    }
  }
  return result as T;
}

export async function getUiStrings(): Promise<UiStrings> {
  const res = await getSafe<Partial<UiStrings>>(`/ui-strings?${POPULATE}`, {
    next: { revalidate: REVALIDATE.LONG, tags: ["ui-strings"] },
  });
  if (!res?.data) return uiStringsFallback;
  return mergeDeep(uiStringsFallback, res.data);
}
