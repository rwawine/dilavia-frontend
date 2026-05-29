/**
 * Strapi Block content types
 * Used for rich text content from Strapi CMS
 */

// Text child within a block
export interface StrapiTextChild {
  type: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
}

// Link child within a block
export interface StrapiLinkChild {
  type: "link";
  url: string;
  children: StrapiTextChild[];
}

export type StrapiInlineChild = StrapiTextChild | StrapiLinkChild;

// Paragraph block
export interface StrapiParagraphBlock {
  type: "paragraph";
  children: StrapiInlineChild[];
}

// Heading block
export interface StrapiHeadingBlock {
  type: "heading";
  level: 1 | 2 | 3 | 4 | 5 | 6;
  children: StrapiInlineChild[];
}

// List item
export interface StrapiListItem {
  type: "list-item";
  children: StrapiInlineChild[];
}

// List block (ordered or unordered)
export interface StrapiListBlock {
  type: "list";
  format: "ordered" | "unordered";
  children: StrapiListItem[];
}

// Quote block
export interface StrapiQuoteBlock {
  type: "quote";
  children: StrapiInlineChild[];
}

// Code block
export interface StrapiCodeBlock {
  type: "code";
  children: StrapiTextChild[];
}

// Image block
export interface StrapiImageBlock {
  type: "image";
  image: {
    url: string;
    alternativeText?: string;
    width?: number;
    height?: number;
  };
}

// Union of all block types
export type StrapiBlock =
  | StrapiParagraphBlock
  | StrapiHeadingBlock
  | StrapiListBlock
  | StrapiQuoteBlock
  | StrapiCodeBlock
  | StrapiImageBlock;

/**
 * Convert Strapi blocks to plain text
 */
export function blocksToText(blocks: StrapiBlock[]): string {
  if (!blocks || !Array.isArray(blocks)) return "";

  return blocks
    .map((block) => {
      switch (block.type) {
        case "paragraph":
        case "heading":
        case "quote":
          return block.children
            .map((child) => {
              if (child.type === "text") return child.text;
              if (child.type === "link") {
                return child.children.map((c) => c.text).join("");
              }
              return "";
            })
            .join("");
        case "list":
          return block.children
            .map((item) =>
              item.children
                .map((c) => {
                  if (c.type === "text") return c.text;
                  return "";
                })
                .join(""),
            )
            .join("\n");
        case "code":
          return block.children.map((c) => c.text).join("");
        case "image":
          return `[Image: ${block.image.alternativeText || ""}]`;
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n\n");
}

/**
 * Convert Strapi blocks to HTML
 */
export function blocksToHtml(blocks: StrapiBlock[]): string {
  if (!blocks || !Array.isArray(blocks)) return "";

  return blocks
    .map((block) => {
      switch (block.type) {
        case "paragraph":
          return `<p>${inlineChildrenToHtml(block.children)}</p>`;
        case "heading":
          const tag = `h${block.level}`;
          return `<${tag}>${inlineChildrenToHtml(block.children)}</${tag}>`;
        case "quote":
          return `<blockquote>${inlineChildrenToHtml(block.children)}</blockquote>`;
        case "list":
          const listTag = block.format === "ordered" ? "ol" : "ul";
          const items = block.children
            .map((item) => `<li>${inlineChildrenToHtml(item.children)}</li>`)
            .join("");
          return `<${listTag}>${items}</${listTag}>`;
        case "code":
          return `<pre><code>${escapeHtml(block.children.map((c) => c.text).join(""))}</code></pre>`;
        case "image":
          return `<img src="${block.image.url}" alt="${escapeHtml(block.image.alternativeText || "")}" />`;
        default:
          return "";
      }
    })
    .join("\n");
}

function inlineChildrenToHtml(children: StrapiInlineChild[]): string {
  return children
    .map((child) => {
      if (child.type === "text") {
        let text = escapeHtml(child.text);
        if (child.bold) text = `<strong>${text}</strong>`;
        if (child.italic) text = `<em>${text}</em>`;
        if (child.underline) text = `<u>${text}</u>`;
        if (child.strikethrough) text = `<s>${text}</s>`;
        if (child.code) text = `<code>${text}</code>`;
        return text;
      }
      if (child.type === "link") {
        const linkText = child.children.map((c) => escapeHtml(c.text)).join("");
        return `<a href="${escapeHtml(child.url)}">${linkText}</a>`;
      }
      return "";
    })
    .join("");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
