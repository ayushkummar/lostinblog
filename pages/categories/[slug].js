import Head from "next/head";
import PostCard from "@/components/PostCard";
import { getCategoryGroups, getPostsByCategory } from "@/data/posts";

export default function CategoryPage({ category, posts }) {
  return (
    <>
      <Head>
        <title>{category.name} | Northstar Journal</title>
        <meta
          name="description"
          content={`Browse ${category.name} stories from Northstar Journal.`}
        />
      </Head>

      <section className="shell category-hero">
        <p className="eyebrow">Category archive</p>
        <h1>{category.name}</h1>
        <p>
          A focused collection of essays and notes exploring {category.name.toLowerCase()} through
          a calm editorial lens.
        </p>
        <div className="category-summary-row">
          <span>{posts.length} published stories</span>
          <span>Updated monthly</span>
        </div>
      </section>

      <section className="shell section-block category-grid">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </section>
    </>
  );
}

export async function getStaticPaths() {
  return {
    paths: getCategoryGroups().map((category) => ({ params: { slug: category.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const category = getCategoryGroups().find((item) => item.slug === params.slug);
  const posts = getPostsByCategory(params.slug);

  return {
    props: {
      category,
      posts,
    },
  };
}
