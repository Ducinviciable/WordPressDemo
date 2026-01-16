import { GraphQLClient } from 'graphql-request';
import { notFound } from 'next/navigation';

const WP_GRAPHQL_URL = process.env.NEXT_PUBLIC_WP_GRAPHQL_URL || 'http://localhost/graphql';
const POSTS_PER_PAGE = 9;

// Khởi tạo GraphQL client
const client = new GraphQLClient(WP_GRAPHQL_URL, {
  headers: {
    'Content-Type': 'application/json',
  },
});

// GraphQL Queries
const GET_POSTS_QUERY = `
  query GetPosts($first: Int!, $after: String) {
    posts(first: $first, after: $after, where: { status: PUBLISH }) {
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
      nodes {
        id
        databaseId
        slug
        title
        excerpt
        content
        date
        author {
          node {
            id
            name
            slug
            avatar {
              url
            }
          }
        }
        featuredImage {
          node {
            id
            sourceUrl
            altText
            mediaDetails {
              width
              height
            }
          }
        }
      }
    }
  }
`;

const GET_POST_BY_SLUG_QUERY = `
  query GetPostBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      id
      databaseId
      slug
      title
      excerpt
      content
      date
      author {
        node {
          id
          name
          slug
          avatar {
            url
          }
        }
      }
      featuredImage {
        node {
          id
          sourceUrl
          altText
          mediaDetails {
            width
            height
          }
        }
      }
    }
  }
`;

// Types cho WPGraphQL
export interface WPMedia {
  id: string;
  sourceUrl: string;
  altText: string;
  mediaDetails: {
    width: number;
    height: number;
  };
}

export interface WPAuthor {
  id: string;
  name: string;
  slug: string;
  avatar: {
    url: string;
  };
}

export interface Post {
  id: string;
  databaseId: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  author: {
    node: WPAuthor;
  };
  featuredImage: {
    node: WPMedia | null;
  };
}

// Transform GraphQL response to match existing component expectations
export interface TransformedPost {
  id: number;
  date: string;
  slug: string;
  title: {
    rendered: string;
  };
  excerpt: {
    rendered: string;
  };
  content: {
    rendered: string;
  };
  _embedded: {
    author: WPAuthor[];
    'wp:featuredmedia'?: {
      id: number;
      source_url: string;
      alt_text: string;
      media_details: {
        width: number;
        height: number;
      };
    }[];
  };
}

function transformPost(post: Post): TransformedPost {
  return {
    id: post.databaseId,
    date: post.date,
    slug: post.slug,
    title: {
      rendered: post.title,
    },
    excerpt: {
      rendered: post.excerpt,
    },
    content: {
      rendered: post.content,
    },
    _embedded: {
      author: [post.author.node],
      ...(post.featuredImage?.node && {
        'wp:featuredmedia': [{
          id: parseInt(post.featuredImage.node.id) || 0,
          source_url: post.featuredImage.node.sourceUrl,
          alt_text: post.featuredImage.node.altText || '',
          media_details: {
            width: post.featuredImage.node.mediaDetails?.width ?? 1200,
            height: post.featuredImage.node.mediaDetails?.height ?? 800,
          },
        }],
      }),
    },
  };
}

// Cache để lưu cursor cho mỗi page (để hỗ trợ page-based pagination)
const cursorCache = new Map<number, string>();

export async function getPosts(page: number = 1): Promise<{ posts: TransformedPost[]; totalPages: number }> {
  try {
    const first = POSTS_PER_PAGE;
    let after: string | null = null;

    // Nếu có cursor đã lưu cho page này, sử dụng nó
    if (page > 1) {
      const cachedCursor = cursorCache.get(page - 1);
      if (cachedCursor) {
        after = cachedCursor;
      } else {
        // Nếu không có cursor, fetch từ đầu và lưu cursor cho các page trước
        // Đây là cách đơn giản, có thể cải thiện bằng cách fetch tất cả cursors trước
        after = null; // Sẽ fetch từ đầu và build cache
      }
    }

    const variables: any = { first };
    if (after) {
      variables.after = after;
    }

    const data = await client.request<{
      posts: {
        pageInfo: {
          hasNextPage: boolean;
          hasPreviousPage: boolean;
          startCursor: string;
          endCursor: string;
        };
        nodes: Post[];
      };
    }>(GET_POSTS_QUERY, variables);

    // Lưu cursor cho page tiếp theo
    if (data.posts.pageInfo.endCursor) {
      cursorCache.set(page, data.posts.pageInfo.endCursor);
    }

    // Tính totalPages dựa trên pageInfo
    // Vì WPGraphQL không trả về total count, ta ước tính dựa trên hasNextPage
    const hasNextPage = data.posts.pageInfo.hasNextPage;
    // Nếu có next page, ít nhất là page + 1, nếu không thì là page hiện tại
    const estimatedTotalPages = hasNextPage ? page + 1 : page;

    const transformedPosts = data.posts.nodes.map(transformPost);

    return {
      posts: transformedPosts,
      totalPages: estimatedTotalPages,
    };
  } catch (error) {
    console.error('Error fetching posts:', error);
    return { posts: [], totalPages: 0 };
  }
}

export async function getPostBySlug(slug: string): Promise<TransformedPost | null> {
  try {
    const data = await client.request<{
      post: Post | null;
    }>(GET_POST_BY_SLUG_QUERY, { slug });

    if (!data.post) {
      notFound();
      return null;
    }

    return transformPost(data.post);
  } catch (error) {
    console.error(`Error fetching post with slug ${slug}:`, error);
    notFound();
    return null;
  }
}
