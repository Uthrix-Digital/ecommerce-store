-- Blog posts move from code (features/blog/posts.ts) to the database, managed
-- at /admin/blog. New table only, plus the 6 posts that were hardcoded, so
-- the live blog keeps every post and URL.

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" DATE NOT NULL,
    "createdAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- CreateIndex
CREATE INDEX "BlogPost_isPublished_publishedAt_idx" ON "BlogPost"("isPublished", "publishedAt" DESC);

-- CreateIndex
CREATE INDEX "BlogPost_category_idx" ON "BlogPost"("category");

-- Posts that were hardcoded in features/blog/posts.ts
INSERT INTO "BlogPost" ("slug", "title", "excerpt", "content", "image", "category", "tags", "isPublished", "publishedAt") VALUES
  ('enhancing-motor-skills-through-play', 'Enhancing motor skills through play', 'Motor skills are divided into two categories: fine motor skills and gross motor skills. Toys play a vital role in the development of both.',
   'Motor skills are divided into two categories: fine motor skills, which use the small muscles of the hands and fingers, and gross motor skills, which use the large muscles of the arms, legs and core.

Stacking blocks, shape sorters and threading beads give little fingers practice with grasping, twisting and placing. Push-and-pull toys, balls and ride-ons get the whole body moving and help build balance and coordination.

The best motor-skill toys are the ones children want to come back to. Rotate a few favourites, play alongside your child, and celebrate the small wins: the first tower that stays up is a big deal!',
   '/images/home/photo-2.jpg', 'Education and Development', ARRAY['Learn & Inspire', 'Tips & Tricks']::TEXT[], true, DATE '2024-03-24'),
  ('fostering-problem-solving-skills', 'Fostering problem solving skills', 'Problem-solving is a critical skill that children begin to develop from a very young age through interactive and engaging play. Toys that challenge children to think and strategize encourage this development.',
   'Problem-solving is a critical skill that children begin to develop from a very young age through interactive and engaging play.

Puzzles, stacking games and building sets ask children to plan, test an idea, and try again when it does not work. That cycle of trial and error is exactly how resilience and logical thinking grow.

Resist the urge to step in too quickly. A gentle question such as “what could you try next?” helps a child find their own solution, and the confidence that comes with it.',
   '/images/home/photo-4.jpg', 'Education and Development', ARRAY['Learn & Inspire', 'Top Toy']::TEXT[], true, DATE '2024-02-12'),
  ('emotional-and-social-development', 'Emotional and Social Development', 'Toys also help children express their emotions and understand those of others, which is foundational for developing empathy and interpersonal skills.',
   'Toys also help children express their emotions and understand those of others, which is foundational for developing empathy and interpersonal skills.

Dolls, plush friends and pretend-play sets let children act out everyday situations: comforting a sad teddy, sharing a pretend meal, taking turns at the toy shop.

Playing together with siblings or friends adds another layer, as children learn to negotiate, share and cooperate. These small moments build big social skills.',
   '/images/home/photo-1.jpg', 'Customer Stories', ARRAY['Family fun', 'Learn & Inspire']::TEXT[], true, DATE '2023-06-16'),
  ('language-development-and-social-skills', 'Language Development and Social Skills', 'Language development is significantly influenced by interactive play. Toys that involve multiple participants can help develop this skill, as well as social skills.',
   'Language development is significantly influenced by interactive play. When children play together, they narrate, ask questions, and explain their ideas.

Board games, puppets and role-play sets are wonderful for building vocabulary. Talking cards and picture books give little ones new words to try out.

Join in the play and describe what you see: “you built a tall red tower!” Rich, everyday conversation is one of the best language toys there is.',
   '/images/home/photo-3.jpg', 'Education and Development', ARRAY['Tips & Tricks', 'Family fun']::TEXT[], true, DATE '2023-09-16'),
  ('choosing-safe-toys-for-babies', 'Choosing safe toys for babies and toddlers', 'Little ones explore with their hands and mouths. Here is a quick checklist to help you pick toys that are fun and safe for every age.',
   'Little ones explore with their hands and mouths, so toy safety comes first.

Check the age recommendation on the label, avoid small parts for children under three, and look for sturdy construction with no sharp edges or loose pieces.

Inspect toys regularly for wear and tear, and keep toys meant for older siblings out of reach of the baby.',
   '/images/home/photo-2.jpg', 'Toy Safety', ARRAY['Tips & Tricks', 'Toy Reviews']::TEXT[], true, DATE '2023-05-02'),
  ('toy-trends-this-season', 'Toy trends this season', 'Wooden toys, open-ended building sets and screen-free learning games are leading the way. Here is what families are loving right now.',
   'Wooden toys, open-ended building sets and screen-free learning games are leading the way this season.

Parents are choosing toys that grow with their child: blocks that become castles, cars and cities, and art supplies that spark endless creativity.

Eco-friendly materials and simple, timeless designs continue to be favourites for both families and gift-givers.',
   '/images/home/photo-4.jpg', 'Toy Trends', ARRAY['Toy Trends', 'Top Toy']::TEXT[], true, DATE '2023-04-10')
ON CONFLICT ("slug") DO NOTHING;
