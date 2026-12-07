'use client';

import { use } from 'react';
import Link from 'next/link';
import { useResource } from '@/lib/admin-client';
import { Skeleton, EmptyState } from '@/components/admin/ui';
import PostEditor, { EMPTY_POST } from '@/components/admin/PostEditor';

export default function EditPostPage({ params }) {
  const { id } = use(params);
  const { data, error } = useResource(`/api/admin/posts/${id}`);
  if (error) return <EmptyState title="Article not found" text={error.message} action={<Link href="/admin/blog" className="text-brand-300 hover:underline">Back to articles</Link>} />;
  if (!data) return <div className="space-y-4"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-16" /><Skeleton className="h-[520px]" /></div>;
  return <PostEditor key={data.item._id} initial={{ ...EMPTY_POST, ...data.item }} />;
}
