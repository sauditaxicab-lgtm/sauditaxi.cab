'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export interface PostInput {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string;
    published?: boolean;
}

const message = (err: unknown) =>
    err && typeof err === 'object' && 'message' in err ? String((err as { message: unknown }).message) : String(err);

export async function createPost(data: PostInput) {
    const supabase = await createClient();

    // Check Auth
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const { error } = await supabase.from('posts').insert([{
            title: data.title,
            slug: data.slug,
            excerpt: data.excerpt,
            content: data.content,
            cover_image: data.coverImage,
            published: data.published ?? true
        }]);

        if (error) {
            console.error('Error creating post:', error);
            return { success: false, error: error.message };
        }

        revalidatePath('/blog');
        revalidatePath('/admin/blog');
        return { success: true };
    } catch (err: unknown) {
        return { success: false, error: message(err) };
    }
}

export async function deletePost(id: string) {
    const supabase = await createClient();

    // Check Auth
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const { error } = await supabase.from('posts').delete().eq('id', id);
        if (error) throw error;
        revalidatePath('/blog');
        revalidatePath('/admin/blog');
        return { success: true };
    } catch (err: unknown) {
        return { success: false, error: message(err) };
    }
}

export async function updatePost(id: string, data: PostInput) {
    const supabase = await createClient();

    // Check Auth
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const { error } = await supabase.from('posts').update({
            title: data.title,
            slug: data.slug,
            excerpt: data.excerpt,
            content: data.content,
            cover_image: data.coverImage,
            published: data.published
        }).eq('id', id);

        if (error) {
            console.error('Error updating post:', error);
            return { success: false, error: error.message };
        }

        revalidatePath('/blog');
        revalidatePath('/admin/blog');
        revalidatePath(`/blog/${data.slug}`);
        return { success: true };
    } catch (err: unknown) {
        return { success: false, error: message(err) };
    }
}
