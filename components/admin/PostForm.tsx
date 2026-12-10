'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Save, ImageIcon, ExternalLink, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { createPost, updatePost } from '@/actions/blog';

export interface PostFormValues {
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string;
    content: string;
    published: boolean;
}

const slugify = (v: string) => v.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const isEmptyHtml = (html: string) => !html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();

export default function PostForm({ postId, initial }: { postId?: string; initial?: PostFormValues }) {
    const router = useRouter();
    const isEdit = !!postId;
    const [values, setValues] = useState<PostFormValues>(
        initial || { title: '', slug: '', excerpt: '', coverImage: '', content: '', published: true }
    );
    // On a new post the slug follows the title until the admin edits it by hand.
    const [slugTouched, setSlugTouched] = useState(isEdit);
    const [saving, setSaving] = useState(false);

    const set = <K extends keyof PostFormValues>(key: K, value: PostFormValues[K]) =>
        setValues((v) => ({ ...v, [key]: value }));

    const onTitle = (title: string) =>
        setValues((v) => ({ ...v, title, slug: slugTouched ? v.slug : slugify(title) }));

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const slug = slugify(values.slug || values.title);
        if (!values.title.trim()) return toast.error('Please add a title.');
        if (!slug) return toast.error('Please add a URL slug.');
        if (isEmptyHtml(values.content)) return toast.error('Please write some content.');

        setSaving(true);
        try {
            const payload = { ...values, slug };
            const result = isEdit ? await updatePost(postId!, payload) : await createPost(payload);
            if (!result.success) {
                toast.error(result.error?.includes('duplicate') ? 'A post with this slug already exists.' : result.error || 'Save failed');
                return;
            }
            toast.success(isEdit ? 'Post updated' : values.published ? 'Post published' : 'Draft saved');
            router.push('/admin/blog');
            router.refresh();
        } catch {
            toast.error('Something went wrong. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const excerptLen = values.excerpt.length;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link href="/admin/blog" className="p-2 hover:bg-gray-200 rounded-full transition-colors" aria-label="Back to posts">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-luxury-black">{isEdit ? 'Edit Post' : 'New Post'}</h1>
                </div>
                <div className="flex items-center gap-3">
                    {isEdit && values.published && (
                        <a href={`/blog/${values.slug}/`} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-luxury-gold">
                            <ExternalLink className="w-4 h-4" /> View
                        </a>
                    )}
                    <Button type="submit" disabled={saving} className="bg-luxury-gold hover:bg-luxury-gold/90 text-black font-bold">
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        {saving ? 'Saving...' : isEdit ? 'Save Changes' : values.published ? 'Publish' : 'Save Draft'}
                    </Button>
                </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_300px] gap-6 items-start">
                {/* Main column */}
                <div className="space-y-6 bg-white p-5 md:p-8 rounded-xl shadow-sm border border-gray-200">
                    <div className="space-y-2">
                        <label htmlFor="post-title" className="text-sm font-medium text-gray-900">Title</label>
                        <Input id="post-title" placeholder="Enter post title..." value={values.title} onChange={(e) => onTitle(e.target.value)}
                            className="text-lg font-serif border-gray-300 text-black placeholder:text-gray-400" />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="post-excerpt" className="text-sm font-medium text-gray-900 flex justify-between">
                            <span>Excerpt <span className="text-gray-400 font-normal">(shown in listings and search)</span></span>
                            <span className={`font-normal ${excerptLen > 160 ? 'text-orange-600' : 'text-gray-400'}`}>{excerptLen}/160</span>
                        </label>
                        <textarea id="post-excerpt" rows={3} value={values.excerpt} onChange={(e) => set('excerpt', e.target.value)}
                            placeholder="A short summary of the post..."
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-luxury-gold focus:border-luxury-gold" />
                    </div>

                    <div className="space-y-2">
                        <span className="text-sm font-medium text-gray-900">Content</span>
                        <RichTextEditor value={values.content} onChange={(v) => set('content', v)} />
                    </div>
                </div>

                {/* Side column */}
                <div className="space-y-6">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-4">
                        <h2 className="font-semibold text-gray-900">Status</h2>
                        <label className="flex items-center justify-between gap-3 cursor-pointer">
                            <span className="text-sm text-gray-700">{values.published ? 'Published (visible on site)' : 'Draft (hidden)'}</span>
                            <button type="button" role="switch" aria-checked={values.published} onClick={() => set('published', !values.published)}
                                className={`relative h-6 w-11 rounded-full transition-colors ${values.published ? 'bg-green-500' : 'bg-gray-300'}`}>
                                <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${values.published ? 'translate-x-5' : ''}`} />
                            </button>
                        </label>
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-2">
                        <label htmlFor="post-slug" className="font-semibold text-gray-900">URL Slug</label>
                        <Input id="post-slug" value={values.slug} placeholder="post-url-slug"
                            onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }}
                            onBlur={() => set('slug', slugify(values.slug))}
                            className="font-mono text-sm bg-gray-50 border-gray-300 text-black" />
                        <p className="text-xs text-gray-500 break-all">sauditaxi.cab/blog/{slugify(values.slug) || '...'}/</p>
                        {isEdit && <p className="text-xs text-orange-600">Changing the slug of a published post breaks existing links to it.</p>}
                    </div>

                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-3">
                        <label htmlFor="post-cover" className="font-semibold text-gray-900 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Cover Image URL</label>
                        <Input id="post-cover" placeholder="https://..." value={values.coverImage} onChange={(e) => set('coverImage', e.target.value)}
                            className="border-gray-300 text-black text-sm placeholder:text-gray-400" />
                        <div className="aspect-video rounded-md overflow-hidden bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                            {values.coverImage
                                // eslint-disable-next-line @next/next/no-img-element
                                ? <img src={values.coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                                : 'No image'}
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
