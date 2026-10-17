import type { BlogCategory } from "./categories";

export interface StrapiImage {
    id: number;
    documentId: string;
    url: string;
    alternativeText?: string;
    width?: number;
    height?: number;
    formats?: {
        thumbnail?: { url: string };
        small?: { url: string };
        medium?: { url: string };
        large?: { url: string };
    };
}

// Strict types for Strapi Blocks
export interface StrapiTextNode {
    type: "text";
    text: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
    code?: boolean;
}

export interface StrapiLinkNode {
    type: "link";
    url: string;
    children: StrapiTextNode[];
}

export interface StrapiImageNode {
    type: "image";
    image?: StrapiImage;
    data?: { attributes: StrapiImage } | StrapiImage;
    width?: number;
    height?: number;
    alternativeText?: string;
    url?: string;
}

export interface StrapiHeadingNode {
    type: "heading";
    level: number;
    children: StrapiTextNode[];
}

export interface StrapiParagraphNode {
    type: "paragraph";
    children: (StrapiTextNode | StrapiLinkNode | StrapiImageNode)[];
}

export interface StrapiListItemNode {
    type: "list-item";
    children: (StrapiParagraphNode | StrapiListNode)[];
}

export interface StrapiListNode {
    type: "list";
    format: "ordered" | "unordered";
    children: StrapiListItemNode[];
}

export interface StrapiQuoteNode {
    type: "quote";
    children: StrapiParagraphNode[];
}

export interface StrapiCodeNode {
    type: "code";
    children: StrapiTextNode[];
}

export type StrapiBlock =
    | StrapiParagraphNode
    | StrapiHeadingNode
    | StrapiListNode
    | StrapiQuoteNode
    | StrapiCodeNode
    | StrapiImageNode;

// Helper union for children allowing recursion
export type StrapiNode =
    | StrapiBlock
    | StrapiTextNode
    | StrapiLinkNode
    | StrapiListItemNode;

/**
 * SEO-компонент (shared.seo) — расширенный SEO-блок поста.
 * Если задан — приоритетнее устаревших полей seo_xxx и og_xxx.
 */
export interface BlogPostSeo {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[] | string;
    canonicalURL?: string;
    metaRobots?: string;
    shareImage?: StrapiImage | StrapiImage[];
}

export interface BlogPost {
    id: number;
    documentId: string;
    title: string;
    slug: string;
    /** Старое поле краткого описания. Новое — excerpt. */
    description?: string;
    excerpt?: string;
    content: StrapiBlock[];
    /** DEPRECATED: используется при отсутствии нового поля seo. */
    seo_title?: string;
    seo_description?: string;
    seo_keywords?: string[];
    og_title?: string;
    og_description?: string;
    readTime: number;
    featured: boolean;
    status_enumeration?: string;
    publishedTime: string;
    createdAt: string;
    updatedAt: string;
    publishedAt: string;
    /** DEPRECATED-формат (массив). Новое поле — coverImage (одиночное). */
    thumbnail?: StrapiImage[];
    coverImage?: StrapiImage | null;
    og_image?: StrapiImage[];
    author?: string;
    category?: BlogCategory | null;
    tags?: string[];
    seo?: BlogPostSeo;
    ai_generated?: boolean;
}

export interface StrapiPagination {
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
}

export interface StrapiResponse<T> {
    data: T[];
    meta: {
        pagination: StrapiPagination;
    };
}

export interface SingleStrapiResponse<T> {
    data: T;
    meta: Record<string, unknown>;
}
