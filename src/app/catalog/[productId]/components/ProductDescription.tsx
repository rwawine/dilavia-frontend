import React from "react";
import styles from "../ProductDetail.module.css";

type Block =
  | { type: "lead"; text: string }
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] };

/**
 * Описание в CMS — плоский текст с пустыми строками между абзацами. Раньше он выводился
 * в один абзац (переносы схлопывались). Первая строка — лид; строка с «:» на конце —
 * подзаголовок, строки после неё до пустой строки — пункты списка.
 */
function parse(text: string): Block[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.split("\n").map((l) => l.trim()).filter(Boolean))
    .filter((p) => p.length > 0);

  const blocks: Block[] = [];
  let listOpen = false;

  paragraphs.forEach((lines, i) => {
    if (i === 0 && lines.length === 1) {
      blocks.push({ type: "lead", text: lines[0] });
      return;
    }
    if (lines.length === 1 && lines[0].endsWith(":")) {
      blocks.push({ type: "h", text: lines[0].replace(/:$/, "") });
      listOpen = true;
      return;
    }
    if (listOpen) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === "ul") last.items.push(...lines);
      else blocks.push({ type: "ul", items: [...lines] });
      return;
    }
    blocks.push({ type: "p", text: lines.join(" ") });
  });
  return blocks;
}

export const ProductDescription = ({ text }: { text: string }) => {
  const blocks = parse(text || "");
  if (blocks.length === 0) return null;

  return (
    <section className={styles.descriptionBlock} aria-label="Описание">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "lead":
            return <p key={i} className={styles.descLead}>{b.text}</p>;
          case "h":
            return <h3 key={i} className={styles.descHeading}>{b.text}</h3>;
          case "ul":
            return (
              <ul key={i} className={styles.descList}>
                {b.items.map((item, k) => <li key={k}>{item}</li>)}
              </ul>
            );
          default:
            return <p key={i} className={styles.descText}>{b.text}</p>;
        }
      })}
    </section>
  );
};
