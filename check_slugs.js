const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const posts = await prisma.blogPost.findMany({ select: { slug: true } });
  console.log(posts);
}

run().finally(() => prisma.$disconnect());
