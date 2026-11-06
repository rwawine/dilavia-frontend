import React from "react";
import Link from "next/link";
import type { Dimension } from "@/entities/product";
import { buildDimensionRows, type DimensionRow } from "@/lib/product-dimensions";
import styles from "./ProductDimensions.module.css";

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
 * Спальное место, вид сверху со стороны фронта дивана: две подушки у спинки (сверху),
 * ниже простёжка матраса. Длина показана по горизонтали (слева направо), ширина — по вертикали.
 */
const BedTop = () => (
  <g {...stroke}>
    <rect x="32" y="5" width="56" height="42" rx="6" fill={FILL} />
    <rect x="37" y="9" width="23" height="10" rx="3.5" fill={FILL_DARK} />
    <rect x="60" y="9" width="23" height="10" rx="3.5" fill={FILL_DARK} />
    <g strokeDasharray="2 6" strokeLinecap="round">
      <line x1="38" y1="27" x2="82" y2="27" />
      <line x1="38" y1="33" x2="82" y2="33" />
      <line x1="38" y1="39" x2="82" y2="39" />
    </g>
  </g>
);

function Icon({ k }: { k: DimensionRow["key"] }) {
  switch (k) {
    case "length":
      return (
        <Frame>
          <SofaFront />
          <Measure x1={9} y1={52} x2={99} y2={52} />
        </Frame>
      );
    case "width":
      return (
        <Frame>
          <SofaSide />
          <Measure x1={36} y1={52} x2={87.3} y2={52} />
        </Frame>
      );
    case "height":
      return (
        <Frame>
          <SofaFront />
          <Measure x1={112} y1={5} x2={112} y2={42} />
        </Frame>
      );
    case "sleepLength":
      return (
        <Frame>
          <BedTop />
          <Measure x1={32} y1={54} x2={88} y2={54} />
        </Frame>
      );
    default:
      return (
        <Frame>
          <BedTop />
          <Measure x1={100} y1={5} x2={100} y2={47} />
        </Frame>
      );
  }
}

interface ProductDimensionsProps {
  dimension: Dimension | null | undefined;
  sleepingPlace?: { width?: number | null; length?: number | null } | null;
}

/** Блок «Размеры»: подпись, иконка со стороной и значение в мм. Показывает только заполненное. */
export const ProductDimensions = ({ dimension, sleepingPlace }: ProductDimensionsProps) => {
  const rows = buildDimensionRows(dimension, sleepingPlace);
  if (rows.length === 0) return null;

  return (
    <section className={styles.block} aria-label="Размеры">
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
              <Icon k={row.key} />
              <span className={styles.value}>{row.mm} мм</span>
            </dd>
          </div>
        ))}
      </dl>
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
