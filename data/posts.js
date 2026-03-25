export const posts = [
  {
    slug: "building-a-quiet-creative-practice",
    title: "Building a Quiet Creative Practice in a Noisy Internet",
    excerpt:
      "A practical rhythm for writers who want consistency without turning their work into content sludge.",
    category: "Writing Life",
    categorySlug: "writing-life",
    readTime: "6 min read",
    publishedAt: "March 12, 2026",
    featured: true,
    coverLabel: "Essay 01",
    accent: "sunrise",
    author: {
      name: "Mira Sol",
      role: "Founding Editor",
    },
    stats: {
      views: "8.2K",
      saves: "1.1K",
    },
    body: [
      "The most reliable creative systems are usually quieter than the internet would have us believe. They are not fueled by daily urgency, hot takes, or a constantly refreshed dashboard. They are built from repeatable rituals that give the work enough structure to survive ordinary life.",
      "That might mean writing for forty focused minutes before opening messages. It might mean keeping one notebook for fragments and another for drafts that are already in motion. The format matters less than the promise underneath it: showing up before the world gets loud.",
      "A quiet practice also makes revision easier. When every piece does not need to become a performance, more ideas are allowed to stay unfinished for a while. Some of them deepen. Some of them disappear. Both outcomes are useful, and neither one is failure.",
      "Writers often confuse visibility with momentum. They are not the same. Visibility can be sporadic. Momentum is intimate. It is the sense that the work is still moving, even if only one paragraph changed today.",
      "When we design a creative life around energy that actually exists instead of energy we wish we had, we become more durable. That durability is what turns isolated bursts into a body of work.",
    ],
  },
  {
    slug: "the-best-city-walks-start-without-a-plan",
    title: "The Best City Walks Start Without a Plan",
    excerpt:
      "A field note on attention, side streets, and why wandering often leads to stronger stories than optimization.",
    category: "City Notes",
    categorySlug: "city-notes",
    readTime: "4 min read",
    publishedAt: "March 08, 2026",
    featured: false,
    coverLabel: "Field Note",
    accent: "harbor",
    author: {
      name: "Elliot Hart",
      role: "City Correspondent",
    },
    stats: {
      views: "5.9K",
      saves: "820",
    },
    body: [
      "A good walk is not efficient. It bends toward curiosity instead of destination and leaves enough margin for detours that would look wasteful on a map. That looseness is exactly what allows a place to reveal its character.",
      "The cafes that feel lived in, the alley mural no one photographed correctly, the florist taping tomorrow's sign into the window. You rarely meet those details while speed-running a neighborhood.",
      "Wandering is a research method disguised as leisure. It teaches scale, rhythm, and surprise. It reminds us that stories are often hiding in transitions rather than landmarks.",
      "If you need a prompt, choose one block that looks ordinary and walk until it stops being ordinary. There is almost always a sentence waiting there.",
    ],
  },
  {
    slug: "what-small-teams-get-right-about-the-web",
    title: "What Small Teams Still Get Right About the Web",
    excerpt:
      "The sharpest digital products often come from teams willing to stay opinionated, close to users, and allergic to bloat.",
    category: "Digital Craft",
    categorySlug: "digital-craft",
    readTime: "7 min read",
    publishedAt: "February 27, 2026",
    featured: true,
    coverLabel: "Studio Brief",
    accent: "ember",
    author: {
      name: "Noah Lane",
      role: "Product Writer",
    },
    stats: {
      views: "9.4K",
      saves: "1.4K",
    },
    body: [
      "Small teams tend to notice friction earlier because they are sitting closer to it. They hear support questions directly, see where the interface hesitates, and feel the cost of every unnecessary layer in the process.",
      "That proximity produces a different kind of quality. It is less about scale theater and more about coherence. Fewer moving parts means stronger taste can survive implementation.",
      "The best small-team products are not minimal for aesthetic reasons alone. They are minimal because clarity is operationally cheaper. Every extra workflow, setting, and permission model has to be explained, maintained, and defended.",
      "This is why constraint can feel luxurious. When a team knows what the product is for, the user spends less time negotiating with it. The experience becomes legible, and legibility is a feature people remember.",
      "The web still rewards that kind of precision. Maybe more than ever.",
    ],
  },
  {
    slug: "the-kitchen-table-as-a-design-tool",
    title: "The Kitchen Table as a Design Tool",
    excerpt:
      "Why prototypes improve when they are explained to someone outside the room where they were made.",
    category: "Design",
    categorySlug: "design",
    readTime: "5 min read",
    publishedAt: "February 14, 2026",
    featured: false,
    coverLabel: "Process",
    accent: "moss",
    author: {
      name: "Anika Rao",
      role: "Design Editor",
    },
    stats: {
      views: "4.8K",
      saves: "610",
    },
    body: [
      "Explaining a design idea to someone who was not in the brainstorm is one of the fastest ways to test whether the idea has real shape. The kitchen table is a good venue for this because it lowers the temperature. You cannot hide behind jargon for very long there.",
      "When a prototype only works with narration from its creator, it is not ready. The work needs stronger cues, simpler flows, or clearer language. Usually all three.",
      "Outside perspectives are especially useful for timing. People notice where the story of a product speeds up too early or withholds context too long. Those pacing issues rarely show up in a component library.",
      "A humble conversation can reveal structural truth faster than another round of internal polishing.",
    ],
  },
];

export function getAllPosts() {
  return posts;
}

export function getFeaturedPosts() {
  return posts.filter((post) => post.featured);
}

export function getPostBySlug(slug) {
  return posts.find((post) => post.slug === slug);
}

export function getCategoryGroups() {
  const map = new Map();

  posts.forEach((post) => {
    if (!map.has(post.categorySlug)) {
      map.set(post.categorySlug, {
        slug: post.categorySlug,
        name: post.category,
        count: 0,
      });
    }

    map.get(post.categorySlug).count += 1;
  });

  return Array.from(map.values());
}

export function getPostsByCategory(slug) {
  return posts.filter((post) => post.categorySlug === slug);
}
