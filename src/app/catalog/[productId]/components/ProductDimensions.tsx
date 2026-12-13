import React from "react";
import Link from "next/link";
import type { Dimension } from "@/entities/product";
import { buildDimensionRows, type DimensionRow } from "@/lib/product-dimensions";
import styles from "./ProductDimensions.module.css";

// Значки размеров: длина спального места идёт по вертикали, ширина по горизонтали.
const LINE = "#57534e";
const FILL = "#f6f1e7";
const FILL_DARK = "#e9dfcb";
const DIM = "#e0a100";

/** Размерная линия со стрелками на концах (горизонтальная или вертикальная). */
const Measure = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => {
  const horizontal = y1 === y2;
  const a = 5;
  const head = (x: number, y: number, dir: 1 | -1) =>
    horizontal
      ? `${x},${y} ${x + dir * a},${y - 3.5} ${x + dir * a},${y + 3.5}`
      : `${x},${y} ${x - 3.5},${y + dir * a} ${x + 3.5},${y + dir * a}`;
  return (
    <g stroke={DIM} strokeWidth="2" strokeLinecap="round" fill={DIM}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={head(x1, y1, 1)} stroke="none" />
      <polygon points={head(x2, y2, -1)} stroke="none" />
    </g>
  );
};

const Frame = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 120 60" width="120" height="60" aria-hidden="true" className={styles.icon}>
    {children}
  </svg>
);

const stroke = { stroke: LINE, strokeWidth: 1.8, strokeLinejoin: "round" as const };

/** Диван спереди: спинка из двух подушек, сиденье, подлокотники, ножки. */
const SofaFront = () => (
  <g {...stroke}>
    <rect x="20" y="5" width="34" height="22" rx="6" fill={FILL} />
    <rect x="54" y="5" width="34" height="22" rx="6" fill={FILL} />
    <rect x="20" y="24" width="68" height="14" rx="3" fill={FILL_DARK} />
    <rect x="9" y="13" width="12" height="25" rx="5" fill={FILL} />
    <rect x="87" y="13" width="12" height="25" rx="5" fill={FILL} />
    <line x1="16" y1="38" x2="16" y2="42" strokeLinecap="round" />
    <line x1="92" y1="38" x2="92" y2="42" strokeLinecap="round" />
  </g>
);

/**
 * Диван сбоку — контур снят с образца: слева арка подлокотника, корпус с закруглённым
 * правым верхним углом и невысокая ступенька справа внизу.
 */
const SofaSide = () => (
  <g {...stroke}>
    <path
      d="M36 45 V8.9 A5.9 5.9 0 0 1 47.8 8.9 V14.5 H78.8 Q83.3 14.5 83.3 19 V45 Z"
      fill={FILL}
    />
    <line x1="36" y1="14.5" x2="47.8" y2="14.5" />
    <path d="M83.3 30.2 H85.3 Q87.3 30.2 87.3 32.2 V43 Q87.3 45 85.3 45 H83.3" fill={FILL_DARK} />
  </g>
);

/**
 * Спальное место, вид сверху: подушки у спинки (сверху), ниже простёжка матраса.
 * Длина идёт от спинки вниз (вертикально), ширина — поперёк, по подушкам (горизонтально).
 */
const BedTop = () => (
  <g {...stroke}>
    <rect x="40" y="4" width="40" height="46" rx="6" fill={FILL} />
    <rect x="44" y="8" width="16" height="10" rx="3.5" fill={FILL_DARK} />
    <rect x="60" y="8" width="16" height="10" rx="3.5" fill={FILL_DARK} />
    <g strokeDasharray="2 6" strokeLinecap="round">
      <line x1="46" y1="27" x2="74" y2="27" />
      <line x1="46" y1="34" x2="74" y2="34" />
      <line x1="46" y1="41" x2="74" y2="41" />
    </g>
  </g>
);

export type DimensionKind = "sofa" | "bed" | "armchair" | "pouf";

/** Какой набор значков показывать, по коду корневой категории товара. */
export function dimensionKindFor(categoryCode?: string | null): DimensionKind {
  const c = (categoryCode ?? "").toLowerCase();
  if (c.includes("krovat")) return "bed";
  if (c.includes("kresl")) return "armchair";
  if (c.includes("puf")) return "pouf";
  return "sofa";
}

/** Кровать сбоку: высокое изголовье, матрас с подушкой, рама на ножках, низкое изножье. */
const BedSide = () => (
  <g {...stroke}>
    <rect x="9" y="8" width="12" height="36" rx="5" fill={FILL} />
    <rect x="12" y="30" width="98" height="10" rx="3" fill={FILL_DARK} />
    <rect x="21" y="20" width="86" height="12" rx="5" fill={FILL} />
    <rect x="25" y="14" width="22" height="8" rx="4" fill={FILL_DARK} />
    <rect x="104" y="24" width="7" height="16" rx="3" fill={FILL} />
    <line x1="14" y1="40" x2="14" y2="44" strokeLinecap="round" />
    <line x1="106" y1="40" x2="106" y2="44" strokeLinecap="round" />
  </g>
);

/** Кровать спереди: изголовье с простёжкой, под ним матрас и рама. */
const BedFront = () => (
  <g {...stroke}>
    <rect x="24" y="5" width="72" height="26" rx="7" fill={FILL} />
    <g strokeLinecap="round" strokeDasharray="2 5">
      <line x1="34" y1="13" x2="86" y2="13" />
      <line x1="34" y1="21" x2="86" y2="21" />
    </g>
    <rect x="18" y="29" width="84" height="12" rx="4" fill={FILL_DARK} />
    <line x1="24" y1="41" x2="24" y2="45" strokeLinecap="round" />
    <line x1="96" y1="41" x2="96" y2="45" strokeLinecap="round" />
  </g>
);

/** Кресло спереди: высокая спинка, сиденье с подушкой, два подлокотника, ножки. */
const ArmchairFront = () => (
  <g {...stroke}>
    <rect x="34" y="5" width="52" height="26" rx="10" fill={FILL} />
    <rect x="34" y="27" width="52" height="12" rx="4" fill={FILL_DARK} />
    <rect x="20" y="15" width="15" height="25" rx="6" fill={FILL} />
    <rect x="85" y="15" width="15" height="25" rx="6" fill={FILL} />
    <line x1="27" y1="40" x2="27" y2="44" strokeLinecap="round" />
    <line x1="93" y1="40" x2="93" y2="44" strokeLinecap="round" />
  </g>
);

/** Кресло сбоку: наклонная спинка, сиденье, подлокотник и ножки. */
const ArmchairSide = () => (
  <g {...stroke}>
    <path d="M34 42 L38 8 Q39 5 43 5 H49 Q52 5 52.5 8 L55 26 H80 Q85 26 85 31 V42 Z" fill={FILL} />
    <rect x="52" y="26" width="33" height="9" rx="3" fill={FILL_DARK} />
    <line x1="40" y1="42" x2="40" y2="46" strokeLinecap="round" />
    <line x1="80" y1="42" x2="80" y2="46" strokeLinecap="round" />
  </g>
);

/** Пуф спереди: мягкий цилиндр со стёжкой по верху. */
const PoufFront = () => (
  <g {...stroke}>
    <path d="M32 18 V38 Q32 45 60 45 Q88 45 88 38 V18 Z" fill={FILL} />
    <ellipse cx="60" cy="18" rx="28" ry="8" fill={FILL_DARK} />
    <circle cx="60" cy="18" r="1.6" fill={LINE} stroke="none" />
  </g>
);

/** Пуф сверху: круг с пуговицей по центру. */
const PoufTop = () => (
  <g {...stroke}>
    <circle cx="60" cy="25" r="21" fill={FILL} />
    <circle cx="60" cy="25" r="12" fill={FILL_DARK} />
    <circle cx="60" cy="25" r="1.8" fill={LINE} stroke="none" />
  </g>
);

function Icon({ k, kind }: { k: DimensionRow["key"]; kind: DimensionKind }) {
  if (k === "sleepLength") {
    return (
      <Frame>
        <BedTop />
        <Measure x1={92} y1={4} x2={92} y2={50} />
      </Frame>
    );
  }
  if (k === "sleepWidth") {
    return (
      <Frame>
        <BedTop />
        <Measure x1={40} y1={55} x2={80} y2={55} />
      </Frame>
    );
  }

  if (kind === "bed") {
    if (k === "length") {
      return (
        <Frame>
          <BedSide />
          <Measure x1={9} y1={52} x2={111} y2={52} />
        </Frame>
      );
    }
    if (k === "width") {
      return (
        <Frame>
          <BedFront />
          <Measure x1={18} y1={52} x2={102} y2={52} />
        </Frame>
      );
    }
    return (
      <Frame>
        <BedSide />
        <Measure x1={4} y1={8} x2={4} y2={44} />
      </Frame>
    );
  }

  if (kind === "armchair") {
    if (k === "length") {
      return (
        <Frame>
          <ArmchairFront />
          <Measure x1={20} y1={52} x2={100} y2={52} />
        </Frame>
      );
    }
    if (k === "width") {
      return (
        <Frame>
          <ArmchairSide />
          <Measure x1={34} y1={52} x2={85} y2={52} />
        </Frame>
      );
    }
    return (
      <Frame>
        <ArmchairFront />
        <Measure x1={110} y1={5} x2={110} y2={44} />
      </Frame>
    );
  }

  if (kind === "pouf") {
    if (k === "length") {
      return (
        <Frame>
          <PoufFront />
          <Measure x1={32} y1={54} x2={88} y2={54} />
        </Frame>
      );
    }
    if (k === "width") {
      return (
        <Frame>
          <PoufTop />
          <Measure x1={39} y1={54} x2={81} y2={54} />
        </Frame>
      );
    }
    return (
      <Frame>
        <PoufFront />
        <Measure x1={102} y1={10} x2={102} y2={45} />
      </Frame>
    );
  }

  // Диван (по умолчанию)
  if (k === "length") {
    return (
      <Frame>
        <SofaFront />
        <Measure x1={9} y1={52} x2={99} y2={52} />
      </Frame>
    );
  }
  if (k === "width") {
    return (
      <Frame>
        <SofaSide />
        <Measure x1={36} y1={52} x2={87.3} y2={52} />
      </Frame>
    );
  }
  return (
    <Frame>
      <SofaFront />
      <Measure x1={112} y1={5} x2={112} y2={42} />
    </Frame>
  );
}

interface ProductDimensionsProps {
  dimension: Dimension | null | undefined;
  sleepingPlace?: { width?: number | null; length?: number | null } | null;
  /** Код категории товара — от него зависят значки (диван, кровать, кресло, пуф). */
  categoryCode?: string | null;
}

/** Блок «Размеры»: подпись, иконка со стороной и значение в мм. Показывает только заполненное. */
export const ProductDimensions = ({ dimension, sleepingPlace, categoryCode }: ProductDimensionsProps) => {
  const kind = dimensionKindFor(categoryCode);
  const allRows = buildDimensionRows(dimension, sleepingPlace);
  // Высоту не показываем нигде: в CMS по ней нет данных.
  // Кровати и кресла: только длина и ширина. Диваны: длина, ширина и спальное место.
  // Пуфы: размеры не показываем, только плашка «Нужен другой размер?».
  const rows =
    kind === "pouf"
      ? []
      : kind === "bed" || kind === "armchair"
        ? allRows.filter((r) => r.key === "length" || r.key === "width")
        : allRows.filter((r) => r.key !== "height");
  if (rows.length === 0 && kind !== "pouf") return null;

  return (
    <section className={styles.block} aria-label={rows.length ? "Размеры" : "Индивидуальный размер"}>
      {rows.length > 0 ? (
        <>
          <div className={styles.head}>
            <h2 className={styles.title}>Размеры</h2>
            <span className={styles.chip}>Можно под ваш размер</span>
          </div>
          <dl className={styles.grid}>
            {rows.map((row) => (
              <div key={row.key} className={styles.item}>
                <dt className={styles.label}>
                  {row.label}
                  {row.hint ? <span className={styles.hint}> ({row.hint})</span> : null}
                </dt>
                <dd className={styles.figure}>
                  <Icon k={row.key} kind={kind} />
                  <span className={styles.value}>{row.mm} мм</span>
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
      <div className={styles.custom}>
        <div className={styles.customText}>
          <strong>Нужен другой размер?</strong>
          <span>
            Изготовим по вашим размерам: подгоним под комнату, проём или матрас. Расскажите, что нужно,
            и менеджер подскажет срок и стоимость.
          </span>
        </div>
        <Link href="/mebel-na-zakaz#zayavka" className={styles.customLink}>
          Заказать свой размер
        </Link>
      </div>
    </section>
  );
};
