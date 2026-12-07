'use client';

import PostEditor, { EMPTY_POST } from '@/components/admin/PostEditor';

export default function NewPostPage() {
  return <PostEditor initial={EMPTY_POST} />;
}
