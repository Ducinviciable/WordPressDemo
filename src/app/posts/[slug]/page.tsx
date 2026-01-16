import { getPostBySlug } from '@/lib/wordpress';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const post = await getPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const author = post._embedded.author[0];
  const featuredMedia = post._embedded['wp:featuredmedia']?.[0];
  const postDate = format(new Date(post.date), 'MMMM d, yyyy');

  return (
    <article className="fade-in max-w-4xl mx-auto">
      <div className="mb-8">
        <Button asChild variant="ghost" className="pl-0">
          <Link href="/">
            <ArrowLeft className="mr-2" />
            Back to all posts
          </Link>
        </Button>
      </div>

      <div className="bg-card/60 backdrop-blur-lg border border-white/20 dark:border-white/10 shadow-xl rounded-2xl p-6 md:p-10 lg:p-12">
        <header className="mb-8 border-b pb-8">
          <h1
            className="text-3xl md:text-5xl font-headline font-bold !mt-0"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
          <div className="mt-4 flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <User size={16} />
              <span>{author.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <time dateTime={post.date}>{postDate}</time>
            </div>
          </div>
        </header>

        {featuredMedia && featuredMedia.media_details && (
          <div className="mb-8 rounded-lg overflow-hidden shadow-md">
            <Image
              src={featuredMedia.source_url}
              alt={featuredMedia.alt_text || post.title.rendered}
              width={featuredMedia.media_details.width || 1200}
              height={featuredMedia.media_details.height || 800}
              className="w-full h-auto object-cover"
              priority
            />
          </div>
        )}

        <div
          className="prose dark:prose-invert max-w-none post-content text-lg"
          dangerouslySetInnerHTML={{ __html: post.content.rendered }}
        />
      </div>
    </article>
  );
}
