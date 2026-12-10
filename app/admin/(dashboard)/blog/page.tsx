import { createClient } from '@/utils/supabase/server';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, FileText, ExternalLink } from 'lucide-react';
import PostActions from '@/components/admin/PostActions';
import { formatDate } from '@/components/admin/StatusBadge';

export const revalidate = 0;

export default async function AdminBlogList() {
    const supabase = await createClient();
    const { data: posts, error } = await supabase
        .from('posts')
        .select('id, title, slug, cover_image, published, created_at')
        .order('created_at', { ascending: false });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold font-serif text-gray-900">Blog Posts</h1>
                    <p className="text-gray-500 mt-1">Write, edit and publish articles.</p>
                </div>
                <Link href="/admin/blog/create">
                    <Button className="bg-luxury-gold hover:bg-luxury-gold/90 text-black font-bold">
                        <Plus className="w-4 h-4 mr-2" /> New Post
                    </Button>
                </Link>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Could not load posts: {error.message}</div>
            )}

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                            <tr>
                                <th className="h-12 px-4 font-medium w-20 hidden sm:table-cell">Image</th>
                                <th className="h-12 px-4 font-medium">Title</th>
                                <th className="h-12 px-4 font-medium">Status</th>
                                <th className="h-12 px-4 font-medium hidden md:table-cell">Date</th>
                                <th className="h-12 px-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {posts?.map((post) => (
                                <tr key={post.id} className="hover:bg-gray-50/60">
                                    <td className="p-4 hidden sm:table-cell">
                                        <div className="h-10 w-16 bg-gray-100 rounded overflow-hidden">
                                            {post.cover_image ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={post.cover_image} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-gray-400"><FileText size={16} /></div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <Link href={`/admin/blog/edit/${post.id}`} className="font-medium text-gray-900 hover:text-luxury-gold">{post.title}</Link>
                                        <div className="text-xs text-gray-500 truncate max-w-[180px] sm:max-w-[320px]">/blog/{post.slug}</div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${post.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                            {post.published ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-500 hidden md:table-cell whitespace-nowrap">{formatDate(post.created_at)}</td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-end gap-1">
                                            {post.published && (
                                                <a href={`/blog/${post.slug}/`} target="_blank" rel="noopener noreferrer" title="View on site"
                                                    className="h-8 w-8 inline-flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-luxury-gold">
                                                    <ExternalLink className="w-4 h-4" />
                                                </a>
                                            )}
                                            <PostActions id={post.id} title={post.title} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {(!posts || posts.length === 0) && (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-gray-500">
                                        No posts yet. Click &quot;New Post&quot; to write your first article.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
