import Head from "next/head";
import Link from "next/link";
import PostCard from "@/components/PostCard";
import { getAllPosts, getPostBySlug } from "@/data/posts";

export default function PostPage({ post, relatedPosts }) {
  if (!post) {
    return null;
  }

  return (
    <>
      <Head>
        <title>{post.title} | Northstar Journal</title>
        <meta name="description" content={post.excerpt} />
      </Head>

      <section className="shell article-shell">
        <div className={`article-hero accent-${post.accent}`}>
          <p className="eyebrow">Feature / {post.category}</p>
          <h1>{post.title}</h1>
          <p className="article-excerpt">{post.excerpt}</p>
          <div className="article-meta-grid">
            <div>
              <span className="meta-label">By</span>
              <strong>{post.author.name}</strong>
            </div>
            <div>
              <span className="meta-label">Published</span>
              <strong>{post.publishedAt}</strong>
            </div>
            <div>
              <span className="meta-label">Read time</span>
              <strong>{post.readTime}</strong>
            </div>
            <div>
              <span className="meta-label">Saved</span>
              <strong>{post.stats.saves}</strong>
            </div>
          </div>
        </div>

        <div className="article-grid">
          <aside className="article-rail">
            <p className="meta-label">Filed under</p>
            <Link href={`/categories/${post.categorySlug}`}>{post.category}</Link>
            <p className="meta-label">Readers</p>
            <p>{post.stats.views} views this month</p>
            <p className="meta-label">Editor</p>
            <p>{post.author.role}</p>
          </aside>

          <article className="article-body">
            {post.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        </div>
      </section>

      <section className="shell section-block related-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Continue reading</p>
            <h2>More from the journal</h2>
          </div>
        </div>

        <div className="featured-grid">
          {relatedPosts.map((relatedPost) => (
            <PostCard key={relatedPost.slug} post={relatedPost} compact />
          ))}
        </div>
      </section>
    </>
  );
}

export async function getStaticPaths() {
  return {
    paths: getAllPosts().map((post) => ({ params: { slug: post.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const post = getPostBySlug(params.slug) || null;
  const relatedPosts = getAllPosts()
    .filter((item) => item.slug !== params.slug)
    .slice(0, 3);

  return {
    props: {
      post,
      relatedPosts,
    },
  };
}
