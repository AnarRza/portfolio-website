const { PrismaClient } = require('./node_modules/@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const posts = await prisma.blogPost.findMany();
  for (const post of posts) {
    let newSlug = post.slug;
    if (newSlug.startsWith('/')) {
      newSlug = newSlug.replace(/^\/+/, '');
      console.log(`Fixing slug for ${post.id}: ${post.slug} -> ${newSlug}`);
      await prisma.blogPost.update({
        where: { id: post.id },
        data: { slug: newSlug }
      });
    }
  }
  console.log("Done fixing DB slugs");
}

run().catch(console.error).finally(() => prisma.$disconnect());
