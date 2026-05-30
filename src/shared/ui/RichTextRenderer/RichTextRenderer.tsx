/**
 * Renderer для Strapi blocks-поля (Slate-like JSON).
 * Поддерживает: paragraph, heading (h1-h6), list (ordered/unordered),
 * list-item, link, image, quote, code; inline-стили: bold, italic,
 * underline, strikethrough, code.
 *
 * Используется на страницах, где контент целиком приходит из CMS
 * (privacy, terms, blog-post.content, category-page.seoText и т.д.).
 */

import React from "react";
import Link from "next/link";

type TextNode = {
  type: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
};

type LinkNode = {
  type: "link";
  url: string;
  children: Array<TextNode | LinkNode>;
};

type InlineNode = TextNode | LinkNode;

type ParagraphNode = { type: "paragraph"; children: InlineNode[] };
type HeadingNode = { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: InlineNode[] };
type ListItemNode = { type: "list-item"; children: InlineNode[] };
type ListNode = {
  type: "list";
  format: "ordered" | "unordered";
  children: ListItemNode[];
};
type ImageNode = {
  type: "image";
  image: { url: string; alternativeText?: string | null; width?: number; height?: number };
};
type QuoteNode = { type: "quote"; children: InlineNode[] };
type CodeNode = { type: "code"; children: Array<{ text: string }> };

type BlockNode =
  | ParagraphNode
  | HeadingNode
  | ListNode
  | ImageNode
  | QuoteNode
  | CodeNode;

function renderInline(node: InlineNode, key: React.Key): React.ReactNode {
  if (node.type === "link") {
    const isExternal = /^https?:\/\//.test(node.url);
    if (isExternal) {
      return (
        <a key={key} href={node.url} target="_blank" rel="noopener noreferrer">
          {node.children.map((c, i) => renderInline(c, i))}
        </a>
      );
    }
    return (
      <Link key={key} href={node.url}>
        {node.children.map((c, i) => renderInline(c, i))}
      </Link>
    );
  }

  // text
  let element: React.ReactNode = node.text;
  if (node.code) element = <code key={`c-${key}`}>{element}</code>;
  if (node.strikethrough) element = <s key={`s-${key}`}>{element}</s>;
  if (node.underline) element = <u key={`u-${key}`}>{element}</u>;
  if (node.italic) element = <em key={`i-${key}`}>{element}</em>;
  if (node.bold) element = <strong key={`b-${key}`}>{element}</strong>;
  return <React.Fragment key={key}>{element}</React.Fragment>;
}

function renderBlock(
  block: BlockNode,
  key: React.Key,
  classNames?: Partial<Record<string, string>>,
): React.ReactNode {
  switch (block.type) {
    case "paragraph":
      return (
        <p key={key} className={classNames?.paragraph}>
          {block.children.map((c, i) => renderInline(c as InlineNode, i))}
        </p>
      );
    case "heading": {
      const Tag = `h${block.level}` as keyof React.JSX.IntrinsicElements;
      return (
        <Tag key={key} className={classNames?.[`heading${block.level}`]}>
          {block.children.map((c, i) => renderInline(c as InlineNode, i))}
        </Tag>
      );
    }
    case "list": {
      const ListTag = block.format === "ordered" ? "ol" : "ul";
      return (
        <ListTag key={key} className={classNames?.list}>
          {block.children.map((item, i) => (
            <li key={i}>
              {item.children?.map((c, j) => renderInline(c as InlineNode, j))}
            </li>
          ))}
        </ListTag>
      );
    }
    case "image":
      return (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={key}
          src={block.image.url}
          alt={block.image.alternativeText ?? ""}
          width={block.image.width}
          height={block.image.height}
          loading="lazy"
          decoding="async"
          className={classNames?.image}
        />
      );
    case "quote":
      return (
        <blockquote key={key} className={classNames?.quote}>
          {block.children.map((c, i) => renderInline(c as InlineNode, i))}
        </blockquote>
      );
    case "code":
      return (
        <pre key={key} className={classNames?.code}>
          <code>{block.children.map((c) => c.text).join("\n")}</code>
        </pre>
      );
    default:
      return null;
  }
}

export interface RichTextRendererProps {
  /** Strapi blocks JSON */
  content: unknown;
  /** CSS-классы для override стилей родителя (paragraph, headingN, list, quote, code, image) */
  classNames?: Partial<Record<string, string>>;
}

export function RichTextRenderer({ content, classNames }: RichTextRendererProps) {
  if (!Array.isArray(content)) return null;
  return (
    <>
      {(content as BlockNode[]).map((block, i) => renderBlock(block, i, classNames))}
    </>
  );
}

export default RichTextRenderer;
