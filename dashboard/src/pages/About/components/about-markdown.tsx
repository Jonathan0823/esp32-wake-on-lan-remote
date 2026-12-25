import { type ReactNode, isValidElement } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { resolveAboutAsset, resolveAboutHref } from '@/lib/about-docs'
import { cn } from '@/lib/utils'
import { MermaidBlock } from '@/pages/About/components/mermaid-block'

const githubMarkdownFont =
  'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"'

const markdownComponents: Components = {
  h1: ({ id, children }) => (
    <h1
      id={id}
      className="text-foreground scroll-mt-6 text-2xl leading-tight font-semibold tracking-tight"
    >
      {children}
    </h1>
  ),
  h2: ({ id, children }) => (
    <h2
      id={id}
      className="text-foreground mt-8 mb-3 scroll-mt-6 text-lg leading-tight font-semibold tracking-tight first:mt-0"
    >
      {children}
    </h2>
  ),
  h3: ({ id, children }) => (
    <h3
      id={id}
      className="text-foreground mt-6 mb-2 scroll-mt-6 text-base leading-tight font-semibold tracking-tight"
    >
      {children}
    </h3>
  ),
  p: ({ node, children }) => (
    <p
      className={cn(
        'text-muted-foreground leading-7',
        node?.properties.align === 'center' && 'text-center',
      )}
    >
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="text-muted-foreground my-4 list-disc space-y-2 pl-6">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="text-muted-foreground my-4 list-decimal space-y-2 pl-6">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-7">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-border text-muted-foreground my-4 border-l-2 pl-4 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border my-6 border-t" />,
  a: ({ href, children }) => {
    const resolvedHref = href ? resolveAboutHref('', href) : href
    const safeExternal =
      !!resolvedHref &&
      (resolvedHref.startsWith('http://') ||
        resolvedHref.startsWith('https://') ||
        resolvedHref.startsWith('//'))

    return (
      <a
        href={resolvedHref}
        target={safeExternal ? '_blank' : undefined}
        rel={safeExternal ? 'noopener noreferrer' : undefined}
        className="text-foreground decoration-border hover:decoration-foreground underline underline-offset-4"
      >
        {children}
      </a>
    )
  },
  code: ({ children, className }) => {
    if (className === 'language-mermaid') {
      return <MermaidBlock diagram={children as string} />
    }
    const inline = !className
    return (
      <code
        className={
          inline
            ? 'bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.85em]'
            : 'text-foreground font-mono text-[0.85em]'
        }
      >
        {children}
      </code>
    )
  },
  pre: ({ children }) => {
    const child = Array.isArray(children) ? children[0] : children
    if (isValidElement(child) && child.type === MermaidBlock) {
      return child
    }
    return (
      <pre className="bg-muted text-foreground my-4 overflow-x-auto rounded-lg border p-4 text-sm leading-6">
        {children}
      </pre>
    )
  },
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table className="text-muted-foreground w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="border-border border-b">{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="border-border border-b last:border-b-0">{children}</tr>,
  th: ({ children }) => <th className="text-foreground py-3 pr-4 font-semibold">{children}</th>,
  td: ({ children }) => <td className="py-3 pr-4 align-top">{children}</td>,
}

type MdNode = { type: string; value?: string; children?: MdNode[] }

// GitHub's "> [!IMPORTANT]" alerts are not part of GFM, so turn the marker into a bold label.
function remarkAlertLabels() {
  return (tree: MdNode) => {
    for (const node of tree.children ?? []) {
      if (node.type !== 'blockquote') continue
      const paragraph = node.children?.[0]
      const first = paragraph?.children?.[0]
      const match = first?.value?.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/)
      if (!paragraph?.children || !first?.value || !match) continue
      const label = match[1][0] + match[1].slice(1).toLowerCase()
      first.value = first.value.slice(match[0].length)
      paragraph.children.unshift(
        { type: 'strong', children: [{ type: 'text', value: label }] },
        { type: 'break' },
      )
    }
  }
}

type MarkdownLinkProps = Readonly<{
  href?: string
  children?: ReactNode
  sourceDir: string
  slug: string
  onLocalLinkClick: (href: string) => void
}>

function MarkdownLink({ href, children, sourceDir, slug, onLocalLinkClick }: MarkdownLinkProps) {
  // Every doc is on one page, so heading ids and in-doc links carry the doc's slug.
  const resolvedHref = href?.startsWith('#')
    ? `#${slug}--${href.slice(1)}`
    : href && resolveAboutHref(sourceDir, href)
  const safeExternal =
    !!resolvedHref &&
    (resolvedHref.startsWith('http://') ||
      resolvedHref.startsWith('https://') ||
      resolvedHref.startsWith('//'))

  return (
    <a
      href={resolvedHref}
      target={safeExternal ? '_blank' : undefined}
      rel={safeExternal ? 'noopener noreferrer' : undefined}
      onClick={() => {
        if (resolvedHref?.startsWith('#')) onLocalLinkClick(resolvedHref)
      }}
      className="text-foreground decoration-border hover:decoration-foreground underline underline-offset-4"
    >
      {children}
    </a>
  )
}

function createMarkdownComponents(
  sourceDir: string,
  slug: string,
  onLocalLinkClick: (href: string) => void,
): Components {
  return {
    ...markdownComponents,
    a: (props) => (
      <MarkdownLink
        {...props}
        sourceDir={sourceDir}
        slug={slug}
        onLocalLinkClick={onLocalLinkClick}
      />
    ),
    img: ({ src, alt, width }) => {
      if (typeof src !== 'string' || !src) return null
      const resolved = resolveAboutAsset(sourceDir, src)
      return (
        <img
          src={resolved}
          alt={alt || ''}
          width={width}
          className={
            resolved.includes('shields.io')
              ? 'inline h-5 align-middle'
              : 'my-4 inline-block h-auto max-w-full rounded-lg align-top'
          }
        />
      )
    },
    source: ({ media, srcSet }) => (
      <source
        media={media}
        srcSet={typeof srcSet === 'string' ? resolveAboutAsset(sourceDir, srcSet) : undefined}
      />
    ),
  }
}

export function DocSection({
  title,
  sourcePath,
  slug,
  sourceDir,
  markdown,
  onLocalLinkClick,
}: Readonly<{
  title: string
  sourcePath: string
  slug: string
  sourceDir: string
  markdown: string
  onLocalLinkClick: (href: string) => void
}>) {
  return (
    <Card id={slug} className="scroll-mt-6 overflow-hidden">
      <CardHeader className="space-y-2 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-xl">{title}</CardTitle>
          <Badge variant="secondary">{sourcePath}</Badge>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="pt-6">
        <article
          className="space-y-4 text-[15px] leading-7"
          style={{ fontFamily: githubMarkdownFont }}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkAlertLabels]}
            // The bundled docs are this repo's own files, so their HTML is trusted.
            rehypePlugins={[rehypeRaw, [rehypeSlug, { prefix: `${slug}--` }]]}
            components={createMarkdownComponents(sourceDir, slug, onLocalLinkClick)}
          >
            {markdown}
          </ReactMarkdown>
        </article>
      </CardContent>
    </Card>
  )
}
