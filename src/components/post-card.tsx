import Link from 'next/link';
import type { Post } from '@/lib/wordpress';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

type PostCardProps = {
  post: Post;
};

export default function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/posts/${post.slug}`} className="group block">
      <Card className="h-full bg-card/60 backdrop-blur-sm border-white/20 dark:border-white/10 shadow-lg transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:scale-105 group-hover:bg-card/80">
        <CardHeader>
          <CardTitle dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
        </CardHeader>
        <CardContent>
          <div
            className="text-muted-foreground text-sm line-clamp-3"
            dangerouslySetInnerHTML={{ __html: post.excerpt.rendered }}
          />
        </CardContent>
      </Card>
    </Link>
  );
}
