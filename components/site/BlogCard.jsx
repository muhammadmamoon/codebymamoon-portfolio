import Image from 'next/image';
import Link from 'next/link';
import { Clock, ArrowUpRight } from 'lucide-react';

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export default function BlogCard({ post, priority = false }) {
  return (
    <Link href={`/blog/${post.slug}`} data-cursor="Read" className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-[var(--bg-soft)] shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-glow">
      <div className="relative aspect-[16/9] overflow-hidden bg-ink-900">
        {post.coverImage ? (
          <Image src={post.coverImage} alt="" fill priority={priority} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" className="object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-aqua-500 to-flare-500" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {post.tags?.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{post.tags.slice(0, 3).map((t) => <span key={t} className="chip">{t}</span>)}</div>}
        <h3 className="flex items-start justify-between gap-3 font-display text-xl font-bold leading-snug">
          {post.title}
          <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-aqua-400" />
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
        <p className="mt-auto flex items-center gap-3 pt-5 text-xs text-muted">
          <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt)}</time>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.readingMinutes} min read</span>
        </p>
      </div>
    </Link>
  );
}
