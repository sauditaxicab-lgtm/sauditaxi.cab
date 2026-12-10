import { notFound } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import PostForm from '@/components/admin/PostForm';

export const revalidate = 0;

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: post } = await supabase.from('posts').select('*').eq('id', id).single();

    if (!post) notFound();

    return (
        <PostForm
            postId={post.id}
            initial={{
                title: post.title || '',
                slug: post.slug || '',
                excerpt: post.excerpt || '',
                coverImage: post.cover_image || '',
                content: post.content || '',
                published: !!post.published,
            }}
        />
    );
}
