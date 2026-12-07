import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import BlogCard from '@/components/site/BlogCard';

export default function LatestPosts({ posts }) {
  if (!posts.length) return null;
  return (
    <section id="blog" className="relative py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="eyebrow">From the blog</p>
            <h2 className="section-title mt-5">Ideas you can <span className="gradient-text">use today.</span></h2>
          </div>
          <Link href="/blog" className="btn-ghost">All articles <ArrowUpRight className="h-4 w-4" /></Link>
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((p) => <BlogCard key={p.slug} post={p} />)}
        </div>
      </div>
    </section>
  );
}
