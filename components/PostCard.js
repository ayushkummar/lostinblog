import Link from "next/link";

export default function PostCard({ post, compact = false }) {
  return (
    <article className={`post-card accent-${post.accent} ${compact ? "compact-card" : ""}`}>
      <div className="post-card-topline">
        <span>{post.coverLabel}</span>
        <span>{post.publishedAt}</span>
      </div>

      <div className="post-card-body">
        <p className="eyebrow">{post.category}</p>
        <h3>
          <Link href={`/posts/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="post-excerpt">{post.excerpt}</p>
      </div>

      <div className="post-card-meta">
        <span>{post.author.name}</span>
        <span>{post.readTime}</span>
      </div>
    </article>
  );
}
