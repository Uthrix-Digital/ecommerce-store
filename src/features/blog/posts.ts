// Static blog content. There is no blog backend yet: edit posts here,
// or later swap these helpers for a CMS / database query.

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  body: string[]; // paragraphs
  date: string; // ISO date
  image: string;
  category: string;
  tags: string[];
};

export const BLOG_CATEGORIES = [
  'Education and Development',
  'Toy Safety',
  'Toy Trends',
  'Customer Stories',
  'Events and Promotions',
];

export const BLOG_PAGE_SIZE = 4;

const POSTS: BlogPost[] = [
  {
    slug: 'enhancing-motor-skills-through-play',
    title: 'Enhancing motor skills through play',
    excerpt:
      'Motor skills are divided into two categories: fine motor skills and gross motor skills. Toys play a vital role in the development of both.',
    body: [
      'Motor skills are divided into two categories: fine motor skills, which use the small muscles of the hands and fingers, and gross motor skills, which use the large muscles of the arms, legs and core.',
      'Stacking blocks, shape sorters and threading beads give little fingers practice with grasping, twisting and placing. Push-and-pull toys, balls and ride-ons get the whole body moving and help build balance and coordination.',
      'The best motor-skill toys are the ones children want to come back to. Rotate a few favourites, play alongside your child, and celebrate the small wins: the first tower that stays up is a big deal!',
    ],
    date: '2024-03-24',
    image: '/images/home/photo-2.jpg',
    category: 'Education and Development',
    tags: ['Learn & Inspire', 'Tips & Tricks'],
  },
  {
    slug: 'fostering-problem-solving-skills',
    title: 'Fostering problem solving skills',
    excerpt:
      'Problem-solving is a critical skill that children begin to develop from a very young age through interactive and engaging play. Toys that challenge children to think and strategize encourage this development.',
    body: [
      'Problem-solving is a critical skill that children begin to develop from a very young age through interactive and engaging play.',
      'Puzzles, stacking games and building sets ask children to plan, test an idea, and try again when it does not work. That cycle of trial and error is exactly how resilience and logical thinking grow.',
      'Resist the urge to step in too quickly. A gentle question such as “what could you try next?” helps a child find their own solution, and the confidence that comes with it.',
    ],
    date: '2024-02-12',
    image: '/images/home/photo-4.jpg',
    category: 'Education and Development',
    tags: ['Learn & Inspire', 'Top Toy'],
  },
  {
    slug: 'emotional-and-social-development',
    title: 'Emotional and Social Development',
    excerpt:
      'Toys also help children express their emotions and understand those of others, which is foundational for developing empathy and interpersonal skills.',
    body: [
      'Toys also help children express their emotions and understand those of others, which is foundational for developing empathy and interpersonal skills.',
      'Dolls, plush friends and pretend-play sets let children act out everyday situations: comforting a sad teddy, sharing a pretend meal, taking turns at the toy shop.',
      'Playing together with siblings or friends adds another layer, as children learn to negotiate, share and cooperate. These small moments build big social skills.',
    ],
    date: '2023-06-16',
    image: '/images/home/photo-1.jpg',
    category: 'Customer Stories',
    tags: ['Family fun', 'Learn & Inspire'],
  },
  {
    slug: 'language-development-and-social-skills',
    title: 'Language Development and Social Skills',
    excerpt:
      'Language development is significantly influenced by interactive play. Toys that involve multiple participants can help develop this skill, as well as social skills.',
    body: [
      'Language development is significantly influenced by interactive play. When children play together, they narrate, ask questions, and explain their ideas.',
      'Board games, puppets and role-play sets are wonderful for building vocabulary. Talking cards and picture books give little ones new words to try out.',
      'Join in the play and describe what you see: “you built a tall red tower!” Rich, everyday conversation is one of the best language toys there is.',
    ],
    date: '2023-09-16',
    image: '/images/home/photo-3.jpg',
    category: 'Education and Development',
    tags: ['Tips & Tricks', 'Family fun'],
  },
  {
    slug: 'choosing-safe-toys-for-babies',
    title: 'Choosing safe toys for babies and toddlers',
    excerpt:
      'Little ones explore with their hands and mouths. Here is a quick checklist to help you pick toys that are fun and safe for every age.',
    body: [
      'Little ones explore with their hands and mouths, so toy safety comes first.',
      'Check the age recommendation on the label, avoid small parts for children under three, and look for sturdy construction with no sharp edges or loose pieces.',
      'Inspect toys regularly for wear and tear, and keep toys meant for older siblings out of reach of the baby.',
    ],
    date: '2023-05-02',
    image: '/images/home/photo-2.jpg',
    category: 'Toy Safety',
    tags: ['Tips & Tricks', 'Toy Reviews'],
  },
  {
    slug: 'toy-trends-this-season',
    title: 'Toy trends this season',
    excerpt:
      'Wooden toys, open-ended building sets and screen-free learning games are leading the way. Here is what families are loving right now.',
    body: [
      'Wooden toys, open-ended building sets and screen-free learning games are leading the way this season.',
      'Parents are choosing toys that grow with their child: blocks that become castles, cars and cities, and art supplies that spark endless creativity.',
      'Eco-friendly materials and simple, timeless designs continue to be favourites for both families and gift-givers.',
    ],
    date: '2023-04-10',
    image: '/images/home/photo-4.jpg',
    category: 'Toy Trends',
    tags: ['Toy Trends', 'Top Toy'],
  },
];

// Newest first
const SORTED = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));

export const BLOG_TAGS = Array.from(new Set(POSTS.flatMap((p) => p.tags)));

export function getPosts({
  q,
  category,
  tag,
}: {
  q?: string;
  category?: string;
  tag?: string;
}) {
  const query = q?.trim().toLowerCase();
  return SORTED.filter(
    (p) =>
      (!query ||
        p.title.toLowerCase().includes(query) ||
        p.excerpt.toLowerCase().includes(query)) &&
      (!category || p.category === category) &&
      (!tag || p.tags.includes(tag))
  );
}

export function getRecentPosts(limit = 3) {
  return SORTED.slice(0, limit);
}

export function getPostBySlug(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}

export function getAllPostSlugs() {
  return POSTS.map((p) => p.slug);
}

export function formatPostDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
