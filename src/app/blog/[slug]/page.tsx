import { fetchBlogPostBySlug, fetchAllSlugs, StrapiNode, getPostCover } from "@/entities/blog";
import { BlogSchema, generateBlogMetadata } from "@/widgets/blog-list/SEO";
import { notFound } from "next/navigation";
import Image from "next/image";
import { PageHeader } from "@/shared/ui/PageHeader";
import styles from "../BlogPost.module.css";
import { Metadata } from "next";
import { BackToBlogButton } from "./BackToBlogButton";
import { LatestBlogPosts } from "@/widgets/blog-list";
import { BlogProducts } from "@/widgets/blog-products/BlogProducts";
import { BlogCta } from "@/widgets/blog-cta/BlogCta";
import { BlogInlineCta } from "@/widgets/blog-inline-cta/BlogInlineCta";

// ISR: статичная генерация + on-demand revalidation через /api/revalidate.
// Если приходит slug, не закрытый generateStaticParams, рендерим на лету.
// Next.js требует литерал в этом экспорте — синхронизировано с REVALIDATE.MEDIUM (300с).
export const revalidate = 300;
export const dynamicParams = true;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata(
  props: BlogPostPageProps,
): Promise<Metadata> {
  try {
    const params = await props.params;
    const post = await fetchBlogPostBySlug(params.slug);
    if (!post) return {};
    return generateBlogMetadata(post);
  } catch (error) {
    console.error("Error generating blog metadata:", error);
    return {};
  }
}

export async function generateStaticParams() {
  try {
    const slugs = await fetchAllSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

// Helper to safely extract text from any StrapiNode
function getNodeText(node: StrapiNode): string {
  if (!node) return "";
  if (node.type === "text") return node.text || "";
  if ("children" in node && Array.isArray(node.children)) {
    return node.children.map(getNodeText).join("");
  }
  return "";
}

function isSimilarToTitle(text: string, title: string): boolean {
  const normalize = (s: string) => s.replace(/[^\wа-яА-ЯёЁ]/gi, "").toLowerCase();
  return normalize(text) === normalize(title);
}

export default async function BlogPostPage(props: BlogPostPageProps) {
  const params = await props.params;
  let post;

  try {
    post = await fetchBlogPostBySlug(params.slug);
  } catch (error) {
    console.error(`[blog/${params.slug}] fetch failed:`, error);
  }

  if (!post) notFound();

  // 1. Pre-process blocks: Filter out empty dummy blocks and merge adjacent lists
  const rawContent = post.content || [];
  const processedBlocks = rawContent
    .filter((block: StrapiNode) => {
      // Keep everything except truly empty paragraphs that might separate lists
      if (block.type === "paragraph") {
        const text = getNodeText(block);
        return (
          text.trim().length > 0 ||
          (block.children &&
            block.children.some((c: StrapiNode) => c.type === "image"))
        );
      }
      return true;
    })
    .reduce((acc: StrapiNode[], current: StrapiNode) => {
      const last = acc[acc.length - 1];
      if (
        last &&
        last.type === "list" &&
        current.type === "list" &&
        last.format === current.format
      ) {
        last.children = [...(last.children || []), ...(current.children || [])];
        return acc;
      }
      acc.push({ ...current });
      return acc;
    }, []);

  // 2. Extract headings for TOC from processed blocks
  const headings: { text: string; id: string }[] = [];
  processedBlocks.forEach((block: StrapiNode) => {
    const pText = getNodeText(block);
    if (
      block.type === "heading" ||
      (block.type === "paragraph" && pText.startsWith("#"))
    ) {
      const text =
        block.type === "heading" ? pText : pText.replace(/^#+\s/, "");
      headings.push({ text, id: `h-${headings.length}` });
    }
  });

  // 3. Professional Recursive Semantic Renderer (NO SPANS, UNWRAPPED LISTS)
  const renderNodes = (
    nodes: StrapiNode[],
    state = { hIdx: 0 },
  ): React.ReactNode => {
    if (!nodes || !Array.isArray(nodes)) return null;

    return nodes.map((node, index) => {
      if (!node) return null;

      // Inline text / Formatting (DIRECTLY, no spans)
      if (node.type === "text") {
        let content: React.ReactNode = node.text || "";
        if (node.bold) content = <strong key={`b-${index}`}>{content}</strong>;
        if (node.italic) content = <em key={`i-${index}`}>{content}</em>;
        if (node.underline) content = <u key={`u-${index}`}>{content}</u>;
        if (node.strikethrough) content = <s key={`s-${index}`}>{content}</s>;
        if (node.code) content = <code key={`c-${index}`}>{content}</code>;
        return content;
      }

      // Link
      if (node.type === "link") {
        return (
          <a
            key={index}
            href={node.url}
            target={node.url?.startsWith("http") ? "_blank" : undefined}
            rel={
              node.url?.startsWith("http") ? "noopener noreferrer" : undefined
            }
          >
            {renderNodes(node.children, state)}
          </a>
        );
      }

      // Block-level
      switch (node.type) {
        case "paragraph":
          const pText = getNodeText(node);
          if (pText.startsWith("#")) {
            const match = pText.match(/^(#+)\s/);
            if (match) {
              let level = match[1].length;
              if (level === 1) level = 2; // Downgrade H1 to H2
              const Tag = `h${level}` as React.ElementType;
              const textContent = pText.replace(/^(#+)\s/, "");
              const hid = `h-${state.hIdx++}`;

              if (hid === "h-0" && isSimilarToTitle(textContent, post.title)) {
                return null;
              }

              return (
                <Tag key={index} id={hid}>
                  {textContent}
                </Tag>
              );
            }
          }
          return <p key={index}>{renderNodes(node.children, state)}</p>;

        case "heading":
          let level = node.level || 2;
          if (level === 1) level = 2; // Downgrade H1 to H2
          const Level = `h${level}` as React.ElementType;
          const hTextOnly = getNodeText(node);
          const hid = `h-${state.hIdx++}`;

          if (hid === "h-0" && isSimilarToTitle(hTextOnly, post.title)) {
            return null;
          }

          return (
            <Level key={index} id={hid}>
              {hTextOnly}
            </Level>
          );

        case "list":
          const ListTag = node.format === "ordered" ? "ol" : "ul";
          return (
            <ListTag key={index}>
              {(node.children || []).map((item: StrapiNode, i: number) => (
                <li key={i}>
                  {/* Aggressive Unwrap: p content goes straight into li */}
                  {("children" in item && Array.isArray(item.children)
                    ? item.children
                    : []
                  ).map((child: StrapiNode) => {
                    if (child.type === "paragraph" && "children" in child)
                      return renderNodes(child.children as StrapiNode[], state);
                    return renderNodes([child], state);
                  })}
                </li>
              ))}
            </ListTag>
          );

        case "list-item":
          // Handle raw list-item if it appears outside list (shouldn't happen in valid structure but safe to have)
          return <li key={index}>{renderNodes(node.children, state)}</li>;

        case "quote":
          return (
            <blockquote key={index}>
              <p>{renderNodes(node.children, state)}</p>
            </blockquote>
          );

        case "image":
          const img =
            node.image ||
            (node.data && "attributes" in node.data
              ? node.data.attributes
              : node.data);
          // Support direct url on node if flattened
          const imgUrl = img?.url || node.url;
          if (!imgUrl) return null;
          return (
            <div key={index} className={styles.post__inline_image}>
              <Image
                src={imgUrl}
                alt={img?.alternativeText || node.alternativeText || ""}
                width={img?.width || node.width || 1200}
                height={img?.height || node.height || 800}
                className={styles.post__image}
                sizes="(max-width: 768px) 100vw, 800px"
                quality={85}
                style={{ width: "100%", height: "auto" }}
              />
            </div>
          );

        case "code":
          return (
            <pre key={index}>
              <code>{renderNodes(node.children, state)}</code>
            </pre>
          );

        default:
          return null;
      }
    });
  };

  const cover = getPostCover(post);

  // Блок-призыв в середине статьи: перед первым заголовком после ~45% текста.
  // Если заголовков во второй половине нет — между абзацами примерно посередине
  // (границы верхнего уровня, так что абзацы и списки не разрываются, и не сразу после заголовка).
  // Короткие статьи (меньше 8 блоков) — без него.
  const renderState = { hIdx: 0 };
  const isHeadingBlock = (b: StrapiNode) =>
    b.type === "heading" || getNodeText(b).startsWith("#");
  let inlineCtaAt = 0;
  if (processedBlocks.length >= 8) {
    const from = Math.floor(processedBlocks.length * 0.45);
    const nextHeading = processedBlocks.findIndex(
      (b: StrapiNode, i: number) => i >= from && isHeadingBlock(b),
    );
    if (nextHeading > 0) {
      inlineCtaAt = nextHeading;
    } else {
      const mid = Math.floor(processedBlocks.length * 0.5);
      let at = mid;
      // не ставим сразу после заголовка и перед списком, оставшимся без вводного абзаца
      while (
        at < processedBlocks.length - 1 &&
        (isHeadingBlock(processedBlocks[at - 1]) || processedBlocks[at].type === "list")
      ) {
        at++;
      }
      inlineCtaAt = at < processedBlocks.length ? at : 0;
    }
  }

  return (
    <article className={styles.post}>
      <BlogSchema post={post} />

      <PageHeader
        breadcrumbs={[
          { label: "Главная", href: "/" },
          { label: "Блог", href: "/blog" },
          { label: post.title, href: `/blog/${post.slug}` },
        ]}
        title={post.title}
        description={
          post.ai_generated ? "✨ Контент создан с помощью ИИ" : undefined
        }
      />

      <div className={styles.post__date}>
        {new Date(post.publishedAt || post.createdAt).toLocaleDateString(
          "ru-RU",
        )}
      </div>

      {cover && (
        <div className={styles.post__cover}>
          <Image
            src={cover.url}
            alt={post.title}
            width={cover.width}
            height={cover.height}
            priority
            quality={85}
            sizes="(max-width: 768px) 100vw, 1200px"
            style={{ width: "100%", height: "auto" }}
          />
        </div>
      )}

      <div className={styles.post__content}>
        {/* {headings.length > 0 && (
          <nav className={styles.toc}>
            <h3 className={styles.toc__title}>Оглавление</h3>
            <ul className={styles.toc__list}>
              {headings.map((h, i) => (
                <li key={i} className={styles.toc__item}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        )} */}
        {post.content && (
          <>
            {renderNodes(processedBlocks.slice(0, inlineCtaAt), renderState)}
            {inlineCtaAt > 0 && inlineCtaAt < processedBlocks.length && (
              <BlogInlineCta title={post.title} />
            )}
            {renderNodes(processedBlocks.slice(inlineCtaAt), renderState)}
          </>
        )}
      </div>

      <BlogCta title={post.title} slug={post.slug} />

      <BlogProducts postTitle={post.title} />

      <footer className={styles.post__footer}>
        <BackToBlogButton />
      </footer>
      <LatestBlogPosts title="Похожие статьи" excludeSlug={post.slug} limit={3} />
    </article>
  );
}
