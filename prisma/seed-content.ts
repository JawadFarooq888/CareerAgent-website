// Copies the site's built-in blog posts, pricing packages, testimonials, FAQs
// and services into the database so they become editable in the admin panel.
//
// Safe to run more than once: each table is only filled if it is empty, so it
// never duplicates or overwrites anything you have added in the admin panel.
//
//   npm run db:seed-content
import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { staticBlogPosts } from "../lib/blog";
import { faqs, pricingPackages, services, testimonials } from "../lib/placeholder-data";

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    if ((await prisma.blogPost.count()) === 0) {
      for (const post of staticBlogPosts) {
        const publishedAt = new Date(`${post.publishedAt}T12:00:00Z`);
        await prisma.blogPost.create({
          data: {
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            content: post.content.join("\n\n"),
            category: post.category,
            seoTitle: post.seoTitle,
            seoDescription: post.seoDescription,
            published: true,
            publishedAt,
            createdAt: publishedAt,
          },
        });
      }
      console.log(`Blog: added ${staticBlogPosts.length} posts.`);
    } else {
      console.log("Blog: table already has posts, skipped.");
    }

    if ((await prisma.pricingPackage.count()) === 0) {
      for (const [index, pkg] of pricingPackages.entries()) {
        await prisma.pricingPackage.create({
          data: {
            name: pkg.name,
            price: pkg.price,
            billingNote: pkg.billingNote,
            description: pkg.description,
            features: [...pkg.features],
            highlighted: pkg.highlighted,
            ctaText: pkg.ctaText,
            paddlePriceId: pkg.paddlePriceId,
            order: index,
            published: true,
          },
        });
      }
      console.log(`Pricing: added ${pricingPackages.length} packages.`);
    } else {
      console.log("Pricing: table already has packages, skipped.");
    }

    if ((await prisma.testimonial.count()) === 0) {
      // Space createdAt one second apart so the site keeps this order.
      const base = Date.now() - testimonials.length * 1000;
      for (const [index, t] of testimonials.entries()) {
        await prisma.testimonial.create({
          data: {
            name: t.name,
            role: t.role,
            company: t.company,
            quote: t.quote,
            rating: t.rating,
            published: true,
            createdAt: new Date(base + index * 1000),
          },
        });
      }
      console.log(`Testimonials: added ${testimonials.length} testimonials.`);
    } else {
      console.log("Testimonials: table already has testimonials, skipped.");
    }

    if ((await prisma.faq.count()) === 0) {
      await prisma.faq.createMany({
        data: faqs.map((f, index) => ({ question: f.question, answer: f.answer, order: index })),
      });
      console.log(`FAQs: added ${faqs.length} FAQs.`);
    } else {
      console.log("FAQs: table already has FAQs, skipped.");
    }

    if ((await prisma.service.count()) === 0) {
      await prisma.service.createMany({
        data: services.map((s, index) => ({
          slug: s.slug,
          title: s.title,
          summary: s.summary,
          icon: s.icon,
          order: index,
        })),
      });
      console.log(`Services: added ${services.length} services.`);
    } else {
      console.log("Services: table already has services, skipped.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
