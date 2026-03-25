import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { readCommunityPosts, writeCommunityPosts } from "@/lib/community-posts";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (session?.user?.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }

  const { id } = req.query;
  const posts = await readCommunityPosts();
  const index = posts.findIndex((post) => post.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Post not found." });
  }

  if (req.method === "PATCH") {
    const nextStatus = req.body?.status === "approved" ? "approved" : null;

    if (!nextStatus) {
      return res.status(400).json({ error: "Unsupported status update." });
    }

    const nextPosts = [...posts];
    nextPosts[index] = {
      ...nextPosts[index],
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };

    await writeCommunityPosts(nextPosts);
    return res.status(200).json({ post: nextPosts[index] });
  }

  if (req.method === "DELETE") {
    const nextPosts = posts.filter((post) => post.id !== id);
    await writeCommunityPosts(nextPosts);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "Method not allowed." });
}
