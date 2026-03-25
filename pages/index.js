import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import PostCard from "@/components/PostCard";
import { getAllPosts, getCategoryGroups, getFeaturedPosts } from "@/data/posts";

const MAX_MEDIA_ITEMS = 4;
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

function formatPostedTime(value) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve({
        id: `${file.name}-${Date.now()}`,
        type: file.type.startsWith("video/") ? "video" : "image",
        src: reader.result,
        name: file.name,
      });
    };

    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function MediaGallery({ items, compact = false }) {
  if (!items?.length) {
    return null;
  }

  return (
    <div className={`media-gallery ${compact ? "compact-media-gallery" : ""}`}>
      {items.map((item) =>
        item.type === "video" ? (
          <video key={item.id || item.src} className="post-media" controls preload="metadata">
            <source src={item.src} />
            Your browser does not support the video tag.
          </video>
        ) : (
          <img key={item.id || item.src} className="post-media" src={item.src} alt={item.name || ""} />
        )
      )}
    </div>
  );
}

export default function HomePage() {
  const { data: session, status } = useSession();
  const [approvedPosts, setApprovedPosts] = useState([]);
  const [pendingPosts, setPendingPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [submitState, setSubmitState] = useState({ type: "", message: "" });
  const [actionState, setActionState] = useState({ type: "", message: "" });
  const [authState, setAuthState] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdminSigningIn, setIsAdminSigningIn] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    media: [],
  });
  const [adminCredentials, setAdminCredentials] = useState({
    email: "",
    password: "",
  });

  const posts = getAllPosts();
  const [leadPost, secondaryPost] = getFeaturedPosts();
  const categories = getCategoryGroups();
  const recentPosts = posts.slice(1);
  const cityPost = posts.find((post) => post.categorySlug === "city-notes");
  const isAdmin = session?.user?.role === "admin";

  useEffect(() => {
    const reveals = document.querySelectorAll(".reveal");

    const handleScroll = () => {
      reveals.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (top < window.innerHeight - 100) {
          el.classList.add("active");
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    async function loadCommunityPosts() {
      setLoadingPosts(true);

      try {
        const query = isAdmin ? "?adminView=1" : "";
        const response = await fetch(`/api/community-posts${query}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load community posts.");
        }

        setApprovedPosts(data.approvedPosts || []);
        setPendingPosts(data.pendingPosts || []);
      } catch (error) {
        setActionState({ type: "error", message: error.message });
      } finally {
        setLoadingPosts(false);
      }
    }

    if (status !== "loading") {
      loadCommunityPosts();
    }
  }, [isAdmin, status]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleMediaChange = async (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) {
      return;
    }

    const tooLarge = files.find((file) => file.size > MAX_FILE_SIZE_BYTES);
    if (tooLarge) {
      setSubmitState({
        type: "error",
        message: `${tooLarge.name} is too large. Keep each file under 2 MB.`,
      });
      event.target.value = "";
      return;
    }

    const availableSlots = MAX_MEDIA_ITEMS - formData.media.length;

    if (availableSlots <= 0) {
      setSubmitState({
        type: "error",
        message: `You can attach up to ${MAX_MEDIA_ITEMS} media items per post.`,
      });
      event.target.value = "";
      return;
    }

    try {
      const nextItems = await Promise.all(files.slice(0, availableSlots).map(fileToDataUrl));
      setFormData((current) => ({
        ...current,
        media: [...current.media, ...nextItems],
      }));
      setSubmitState({ type: "", message: "" });
    } catch (error) {
      setSubmitState({ type: "error", message: error.message });
    } finally {
      event.target.value = "";
    }
  };

  const handleRemoveMedia = (id) => {
    setFormData((current) => ({
      ...current,
      media: current.media.filter((item) => item.id !== id),
    }));
  };

  const handleAdminCredentialChange = (event) => {
    const { name, value } = event.target;
    setAdminCredentials((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const reloadCommunityPosts = async () => {
    const query = isAdmin ? "?adminView=1" : "";
    const response = await fetch(`/api/community-posts${query}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not refresh community posts.");
    }

    setApprovedPosts(data.approvedPosts || []);
    setPendingPosts(data.pendingPosts || []);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitState({ type: "", message: "" });

    if (!session) {
      setSubmitState({ type: "error", message: "Sign in with Google before publishing." });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/community-posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not submit your post.");
      }

      setFormData({
        title: "",
        content: "",
        media: [],
      });
      setSubmitState({ type: "success", message: data.message });
      await reloadCommunityPosts();
    } catch (error) {
      setSubmitState({ type: "error", message: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModeration = async (postId, method, statusValue) => {
    setActionState({ type: "", message: "" });

    try {
      const response = await fetch(`/api/community-posts/${postId}`, {
        method,
        headers:
          method === "PATCH"
            ? {
                "Content-Type": "application/json",
              }
            : undefined,
        body: method === "PATCH" ? JSON.stringify({ status: statusValue }) : undefined,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update the post.");
      }

      setActionState({
        type: "success",
        message: method === "DELETE" ? "Post deleted." : "Post approved.",
      });
      await reloadCommunityPosts();
    } catch (error) {
      setActionState({ type: "error", message: error.message });
    }
  };

  const handleAdminSignIn = async (event) => {
    event.preventDefault();
    setAuthState({ type: "", message: "" });
    setIsAdminSigningIn(true);

    try {
      const result = await signIn("credentials", {
        email: adminCredentials.email,
        password: adminCredentials.password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error("Invalid admin email or password.");
      }

      setAdminCredentials({
        email: "",
        password: "",
      });
      setAuthState({ type: "success", message: "Admin access granted." });
    } catch (error) {
      setAuthState({ type: "error", message: error.message });
    } finally {
      setIsAdminSigningIn(false);
    }
  };

  return (
    <>
      <Head>
        <title>Northstar Journal | Thoughtful stories for modern makers</title>
      </Head>

      <section className="hero-section reveal">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Independent online magazine</p>
            <div className="hero-divider" />
            <h1>Not faster. Better observed.</h1>
            <p className="hero-text">
              Northstar Journal collects essays on writing, digital craft, city life, and
              the quiet systems that help meaningful work endure.
            </p>

            <div className="hero-actions">
              <Link href={`/posts/${leadPost.slug}`} className="button-primary">
                Read the cover story
              </Link>
              <Link href={`/categories/${secondaryPost.categorySlug}`} className="button-secondary">
                Browse by section
              </Link>
            </div>
          </div>

          <div className="hero-stack">
            <article className="hero-feature accent-sunrise">
              <p className="feature-kicker">Cover Story</p>
              <h2>{leadPost.title}</h2>
              <p>{leadPost.excerpt}</p>
              <div className="feature-meta">
                <span>{leadPost.author.name}</span>
                <span>{leadPost.publishedAt}</span>
                <span>{leadPost.readTime}</span>
              </div>
            </article>

            <article className="mini-feature">
              <p className="eyebrow">City Dispatch</p>
              <h3>{cityPost.title}</h3>
              <p>{cityPost.excerpt}</p>
              <Link href={`/posts/${cityPost.slug}`}>Open field note</Link>
            </article>
          </div>
        </div>
      </section>

      <section className="shell stats-strip reveal">
        <div>
          <strong>04</strong>
          <span>sections, each with its own rhythm</span>
        </div>
        <div>
          <strong>12K+</strong>
          <span>monthly readers returning for longform</span>
        </div>
        <div>
          <strong>Weekly</strong>
          <span>publishing cadence with no filler</span>
        </div>
      </section>

      <section className="shell section-block reveal">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Featured pieces</p>
            <h2>Fresh from the front page</h2>
          </div>
          <p className="section-note">
            A compact editorial mix of reported notes, essays, and practical reflections.
          </p>
        </div>

        <div className="featured-grid">
          {posts.slice(0, 3).map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section className="shell split-section reveal">
        <div>
          <div className="section-heading left-aligned">
            <div>
              <p className="eyebrow">Categories</p>
              <h2>Read by interest</h2>
            </div>
          </div>

          <div className="category-list">
            {categories.map((category) => (
              <Link key={category.slug} href={`/categories/${category.slug}`} className="category-pill">
                <span>{category.name}</span>
                <span>{category.count} stories</span>
              </Link>
            ))}
          </div>
        </div>

        <aside className="newsletter-card">
          <p className="eyebrow">Weekly dispatch</p>
          <h2>One measured note in your inbox every Friday.</h2>
          <p>
            A short editorial letter on what we are reading, sketching, and noticing across the
            journal.
          </p>
          <form className="newsletter-form">
            <input type="email" placeholder="Email address" aria-label="Email address" />
            <button type="button">Join the list</button>
          </form>
        </aside>
      </section>

      <section className="shell section-block reveal">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Latest</p>
            <h2>Recent writing</h2>
          </div>
        </div>

        <div className="recent-list">
          {recentPosts.map((post) => (
            <Link key={post.slug} href={`/posts/${post.slug}`} className="recent-item">
              <div>
                <p className="eyebrow">{post.category}</p>
                <h3>{post.title}</h3>
              </div>
              <p>{post.excerpt}</p>
              <span>{post.publishedAt}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell section-block reveal community-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Community Desk</p>
            <h2>Google sign-in, richer posts, and admin moderation</h2>
          </div>
          <p className="section-note">
            Users can sign in with Google, submit media-rich posts, and admins can approve or
            delete community submissions.
          </p>
        </div>

        <div className="community-auth-panel">
          <div className="auth-copy">
            <p className="eyebrow">Sign in</p>
            <h3>Google sign-in for readers, protected credentials for moderation.</h3>
            <p>
              Readers sign in with Google and can submit posts for review. Moderation stays behind
              a predefined admin email and password.
            </p>
          </div>

          <div className="auth-actions-panel">
            {session ? (
              <>
                <div className="auth-badge-row">
                  <span className={`user-chip ${isAdmin ? "admin-chip" : ""}`}>
                    {isAdmin ? "Admin session" : "User session"}
                  </span>
                  <span className="session-copy">{session.user.email}</span>
                </div>
                <p className="auth-hint">
                  {isAdmin
                    ? "Your posts publish immediately, and you can moderate the pending queue."
                    : "Your posts go into the pending queue until an admin approves them."}
                </p>
              </>
            ) : (
              <>
                <button type="button" className="button-primary" onClick={() => signIn("google")}>
                  Sign in with Google
                </button>
                <p className="auth-hint">Use Google to write posts and join the community desk.</p>
                <form className="admin-access-form" onSubmit={handleAdminSignIn}>
                  <p className="eyebrow">Admin access</p>
                  <label className="form-field">
                    <span>Email</span>
                    <input
                      type="email"
                      name="email"
                      value={adminCredentials.email}
                      onChange={handleAdminCredentialChange}
                      placeholder="admin@example.com"
                      autoComplete="username"
                      required
                    />
                  </label>
                  <label className="form-field">
                    <span>Password</span>
                    <input
                      type="password"
                      name="password"
                      value={adminCredentials.password}
                      onChange={handleAdminCredentialChange}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                    />
                  </label>
                  <button type="submit" className="button-secondary" disabled={isAdminSigningIn}>
                    {isAdminSigningIn ? "Checking..." : "Enter dashboard"}
                  </button>
                </form>
                {authState.message ? (
                  <p className={`form-message ${authState.type}`}>{authState.message}</p>
                ) : null}
              </>
            )}
          </div>
        </div>

        <div className="community-grid">
          <form className="community-form" onSubmit={handleSubmit}>
            <div className="form-heading">
              <p className="eyebrow">Create a post</p>
              <h3>Publish words, images, and short videos.</h3>
            </div>

            <label className="form-field">
              <span>Post title</span>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Behind the scenes of my latest article"
                required
              />
            </label>

            <label className="form-field">
              <span>Your blog post</span>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="Write your post here..."
                rows="8"
                required
              />
            </label>

            <label className="form-field media-picker">
              <span>Attach media</span>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleMediaChange}
                disabled={!session}
              />
              <small>Up to {MAX_MEDIA_ITEMS} files. Images and short videos under 2 MB each.</small>
            </label>

            <MediaGallery items={formData.media} compact />

            {formData.media.length > 0 ? (
              <div className="media-chip-row">
                {formData.media.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="media-chip"
                    onClick={() => handleRemoveMedia(item.id)}
                  >
                    Remove {item.name}
                  </button>
                ))}
              </div>
            ) : null}

            {submitState.message ? (
              <p className={`form-message ${submitState.type}`}>{submitState.message}</p>
            ) : null}

            <button type="submit" className="button-primary" disabled={!session || isSubmitting}>
              {isSubmitting ? "Submitting..." : isAdmin ? "Publish post" : "Submit for approval"}
            </button>
          </form>

          <div className="community-posts-panel">
            <div className="community-posts-header">
              <div>
                <p className="eyebrow">Approved posts</p>
                <h3>Live on the page</h3>
              </div>
              {loadingPosts ? <span className="status-copy">Loading...</span> : null}
            </div>

            {approvedPosts.length === 0 && !loadingPosts ? (
              <article className="community-post empty-post">
                <p className="eyebrow">No approved posts yet</p>
                <h3>The community board is ready for its first story.</h3>
                <p>Sign in, add a post, and let an admin send it live.</p>
              </article>
            ) : (
              <div className="community-posts">
                {approvedPosts.map((post) => (
                  <article key={post.id} className="community-post">
                    <div className="community-post-topline">
                      <div className="post-author">
                        {post.author.image ? (
                          <img src={post.author.image} alt={post.author.name} className="author-avatar" />
                        ) : null}
                        <div>
                          <p className="eyebrow">Posted by {post.author.name}</p>
                          <span>{formatPostedTime(post.createdAt)}</span>
                        </div>
                      </div>
                      {isAdmin ? (
                        <button
                          type="button"
                          className="inline-action danger-action"
                          onClick={() => handleModeration(post.id, "DELETE")}
                        >
                          Delete
                        </button>
                      ) : null}
                    </div>
                    <h3>{post.title}</h3>
                    <p>{post.content}</p>
                    <MediaGallery items={post.media} />
                  </article>
                ))}
              </div>
            )}

            {isAdmin ? (
              <div className="moderation-panel">
                <div className="community-posts-header">
                  <div>
                    <p className="eyebrow">Pending queue</p>
                    <h3>Needs admin approval</h3>
                  </div>
                </div>

                {pendingPosts.length === 0 ? (
                  <article className="community-post empty-post">
                    <p className="eyebrow">Queue clear</p>
                    <h3>No posts are waiting for review.</h3>
                    <p>New user submissions will show up here automatically.</p>
                  </article>
                ) : (
                  <div className="community-posts">
                    {pendingPosts.map((post) => (
                      <article key={post.id} className="community-post pending-post">
                        <div className="community-post-topline">
                          <div className="post-author">
                            {post.author.image ? (
                              <img
                                src={post.author.image}
                                alt={post.author.name}
                                className="author-avatar"
                              />
                            ) : null}
                            <div>
                              <p className="eyebrow">Queued by {post.author.name}</p>
                              <span>{post.author.email}</span>
                            </div>
                          </div>
                          <span className="status-chip">Pending</span>
                        </div>
                        <h3>{post.title}</h3>
                        <p>{post.content}</p>
                        <MediaGallery items={post.media} />
                        <div className="moderation-actions">
                          <button
                            type="button"
                            className="button-primary"
                            onClick={() => handleModeration(post.id, "PATCH", "approved")}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="button-secondary"
                            onClick={() => handleModeration(post.id, "DELETE")}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {actionState.message ? (
              <p className={`form-message ${actionState.type}`}>{actionState.message}</p>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
