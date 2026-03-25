import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import {
  readCommunityPosts,
  sortPostsByDate,
  writeCommunityPosts,
} from "@/lib/community-posts";

function sanitizeMedia(media = []) {
  return media
    .filter((item) => item?.src && item?.type)
    .slice(0, 4)
    .map((item, index) => ({
      id: item.id || `${Date.now()}-${index}`,
      type: item.type === "video" ? "video" : "image",
      src: item.src,
      name: item.name || `media-${index + 1}`,
    }));
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "8mb",
    },
  },
};

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  const isAdmin = session?.user?.role === "admin";

  if (req.method === "GET") {
    const posts = sortPostsByDate(await readCommunityPosts());
    const approvedPosts = posts.filter((post) => post.status === "approved");
    const pendingPosts = isAdmin ? posts.filter((post) => post.status === "pending") : [];

    return res.status(200).json({
      approvedPosts,
      pendingPosts,
      role: isAdmin ? "admin" : session ? "user" : "guest",
    });
  }

  if (req.method === "POST") {
    if (!session?.user?.email) {
      return res.status(401).json({ error: "Sign in with Google to submit a post." });
    }

    const title = req.body?.title?.trim();
    const content = req.body?.content?.trim();
    const media = sanitizeMedia(req.body?.media);

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required." });
    }

    const posts = await readCommunityPosts();
    const now = new Date().toISOString();
    const nextPost = {
      id: `${Date.now()}`,
      title,
      content,
      media,
      status: isAdmin ? "approved" : "pending",
      createdAt: now,
      updatedAt: now,
      author: {
        name: session.user.name || session.user.email,
        email: session.user.email,
        image: session.user.image || "",
        role: isAdmin ? "admin" : "user",
      },
    };

    const nextPosts = sortPostsByDate([nextPost, ...posts]);
    await writeCommunityPosts(nextPosts);

    return res.status(201).json({
      post: nextPost,
      message: isAdmin
        ? "Post published immediately."
        : "Post submitted for admin approval.",
    });
  }

  return res.status(405).json({ error: "Method not allowed." });
}
