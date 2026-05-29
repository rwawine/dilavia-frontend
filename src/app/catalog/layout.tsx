/**
 * Layout каталога — пустой контейнер.
 * Глобальный ItemList со всеми товарами был удалён: он дублировал
 * структурированные данные на каждой подстранице и ронял Core Web Vitals.
 * Schema.org теперь генерируется per-page (категория / подкатегория /
 * товар) на самих страницах.
 */
export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
