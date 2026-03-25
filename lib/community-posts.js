import { promises as fs } from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "community-posts.json");

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

export async function readCommunityPosts() {
  await ensureDataFile();

  const content = await fs.readFile(DATA_FILE, "utf8");

  try {
    const posts = JSON.parse(content);
    return Array.isArray(posts) ? posts : [];
  } catch {
    return [];
  }
}

export async function writeCommunityPosts(posts) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(posts, null, 2), "utf8");
}

export function sortPostsByDate(posts) {
  return [...posts].sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}
