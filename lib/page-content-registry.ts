// Every piece of website text that can be edited in Admin → Page Content.
//
// Each field has a default (the original text). Only edited values are saved
// in the database (ContentBlock, key "content.<key>"), so "reset" simply
// deletes the saved value. Text may use these placeholders, filled in on the
// site: {siteName} {ownerName} {ownerTitle} {email} {legalEntity} {refundDays}

export type FieldType = "text" | "textarea" | "lines" | "markdown";

export type ContentField = {
  key: string;
  label: string;
  type: FieldType;
  default: string;
  help?: string;
};

export type ContentSection = {
  id: string;
  page: string;
  title: string;
  description?: string;
  fields: ContentField[];
};

const text = (key: string, label: string, def: string, help?: string): ContentField => ({
  key,
  label,
  type: "text",
  default: def,
  help,
});
const area = (key: string, label: string, def: string, help?: string): ContentField => ({
  key,
  label,
  type: "textarea",
  default: def,
  help,
});
const lines = (key: string, label: string, def: string[], help = "One item per line."): ContentField => ({
  key,
  label,
  type: "lines",
  default: def.join("\n"),
  help,
});
const md = (key: string, label: string, def: string, help?: string): ContentField => ({
  key,
  label,
  type: "markdown",
  default: def.trim(),
  help,
});

// Eyebrow + title + description used above most sections.
const heading = (prefix: string, eyebrow: string, title: string, description?: string) => [
  text(`${prefix}.eyebrow`, "Small label above the title", eyebrow),
  text(`${prefix}.title`, "Title", title),
  ...(description !== undefined ? [area(`${prefix}.description`, "Description", description)] : []),
];

const PRIVACY = `
This policy explains what personal information {siteName} collects, why we collect it, and what choices you have.

## Who is responsible for your data

{legalEntity} is the data controller for the information described here. You can contact us about privacy at [{email}](mailto:{email}).

## What we collect and why

- **Contact and consultation forms:** your name, email, phone number (if you give it) and your message. We use this to reply to you and to provide the services you ask for. The legal basis is taking steps at your request before entering into a contract, and performing that contract.
- **Information for your job search:** details you share with us, such as your resume, work history and target roles. We use this only to deliver your services, on the basis of our contract with you.
- **Newsletter:** your email address, if you subscribe. We use it to send career tips, based on your consent. You can unsubscribe at any time by emailing us.
- **Payments:** handled by Paddle.com, our Merchant of Record. Paddle collects your payment details directly; we never see or store your full card number. We receive order details such as your name, email and what you bought.
- **Website usage:** if analytics is enabled, basic information about how visitors use the site (pages viewed, device and browser type, approximate location), based on our legitimate interest in improving the website.

We do not sell your personal information.

## Who we share it with

We share personal information only with:

- service providers who help us run the website and our business, such as website hosting, our database provider, our email delivery service (Resend) and analytics (Google Analytics);
- Paddle.com, which processes payments as our Merchant of Record;
- professional advisers, such as accountants or lawyers, where needed;
- authorities, when the law requires it.

We will only share your resume or details with employers or recruiters as part of your job search, and only as agreed with you.

## Cookies

We use cookies that are needed for the website to work. If analytics is enabled, Google Analytics also sets cookies to count visits and understand how the site is used. You can block or delete cookies in your browser settings, and you can opt out of Google Analytics with Google's [opt-out browser add-on](https://tools.google.com/dlpage/gaoptout).

## How long we keep it

- Inquiries that do not become clients: up to 24 months.
- Client records: for as long as we work together, then up to 6 years for tax and legal reasons.
- Newsletter email: until you unsubscribe.

## Your rights

You can ask us to give you a copy of your data, correct it, delete it, or stop using it for a particular purpose. Where we rely on your consent, you can withdraw it at any time. To make a request, email [{email}](mailto:{email}). We will reply within one month. If you are in the UK or EU, you also have the right to complain to your local data protection authority.

## International transfers

We work remotely and our service providers may store data in other countries, including the United States. Where required, we rely on safeguards such as Standard Contractual Clauses offered by those providers.

## Security

We take reasonable steps to protect your information, including encrypted connections (HTTPS) and limiting access to the people who need it.

## Changes

We may update this policy from time to time. The date at the top shows when it was last changed. See also our [Terms & Conditions](/terms-conditions) and [Refund Policy](/refund-policy).
`;

const TERMS = `
## Who we are

This website and the {siteName} services are provided by {legalEntity} ("we", "us"). When you use this website or buy our services, you are entering into an agreement with us. By using the website, you accept these terms. If you do not agree, please do not use the website.

## Our services

{siteName} provides career services, including reverse recruiting, job search support, resume and LinkedIn writing, interview coaching and career consulting, as described on our [Services](/services) and [Pricing](/pricing) pages. We will agree the details of your engagement, such as target roles and schedule, with you when you start.

## No guarantee of a job

We work hard to improve your job search, but hiring decisions are made only by employers. We cannot and do not guarantee any interview, job offer or salary.

## Payments and subscriptions

Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders, and handles payment, billing and refunds. Paddle's [buyer terms](https://www.paddle.com/legal/checkout-buyer-terms) also apply to your purchase.

- Prices are shown on our Pricing page. Taxes are calculated at checkout.
- One-time packages are paid once, at the time of purchase.
- Monthly plans are billed every month from the date you subscribe and renew automatically until you cancel. You can cancel at any time, and cancellation takes effect at the end of the current billing month.

## Refunds

You can request a full refund within {refundDays} days of any payment. See our [Refund Policy](/refund-policy) for details.

## Your responsibilities

You agree to give us accurate information about your experience and background. We are not responsible for problems caused by information you give us that is inaccurate. You are responsible for reviewing and approving materials (such as your resume) before they are used.

## Acceptable use

When using this website, you must not:

- break any law or use the website for fraud or spam;
- infringe anyone's intellectual property;
- interfere with the website's security, including uploading malware, probing for vulnerabilities or scraping the website.

## Intellectual property

We own this website and its content, including text, design and our methods. Once you have paid, you may use the materials we prepare for you (such as your resume, cover letters and LinkedIn text) for your own job search.

## Website availability

We try to keep the website running smoothly, but we do not promise that it will always be available or free of errors.

## Suspension and termination

We may suspend or end our services if you seriously or repeatedly break these terms, do not pay, or if there is a fraud or security risk.

## Limitation of liability

To the extent allowed by law, we are not liable for any indirect or consequential loss arising from your use of the website or our services. Our total liability to you is limited to the amount you paid us for the service concerned. Nothing in these terms limits rights you have under consumer protection law.

## Changes to these terms

We may update these terms from time to time. The date at the top shows when they were last changed.

## Contact

Questions about these terms can be sent to [{email}](mailto:{email}) or through our [contact page](/contact).
`;

const REFUND = `
We want you to feel confident working with {siteName}. If you are not happy with a purchase, you can ask for a full refund within **{refundDays} days** of the payment date, for any reason.

## One-time packages

For one-time packages (such as the Starter package), you can request a full refund within {refundDays} days of your purchase.

## Monthly plans

For monthly plans (such as the Accelerator package), you can request a full refund of any monthly payment within {refundDays} days of that payment. You can cancel at any time, and you will not be charged for the following month. Cancelling stops future payments; it does not by itself refund a past payment.

## How to request a refund

Our orders are processed by our online reseller Paddle.com, who is the Merchant of Record. To request a refund, you can either:

- visit [paddle.net](https://paddle.net) and look up your order using the email address you paid with, or
- email us at [{email}](mailto:{email}) with your order number, and we will arrange it for you.

Approved refunds go back to the original payment method. Depending on your bank, it can take 5–10 business days to appear.

## Free consultations

The initial consultation is free, so no payment or refund is involved.

## Questions

If you have any questions about this policy, please [contact us](/contact) or email [{email}](mailto:{email}). See also our [Terms & Conditions](/terms-conditions).
`;

const ABOUT_BODY = `
After years working as a corporate recruiter, I saw the same pattern over and over: talented, qualified candidates were getting passed over — not because they weren't good enough, but because their applications weren't built to get past the first screen.

I started {siteName} to flip the script. Instead of working for companies trying to fill roles, I work directly for job seekers — using the same insider knowledge of ATS systems, hiring processes, and recruiter psychology to help you get noticed, get interviews, and get hired.

Every client gets a personalized strategy, not a generic template. My goal is simple: shorten your job search and put you in the best possible position to negotiate a great offer.
`;

const pageHero = (prefix: string, eyebrow: string, title: string, description: string) => [
  text(`${prefix}.eyebrow`, "Small label above the title", eyebrow),
  text(`${prefix}.title`, "Page title", title),
  area(`${prefix}.description`, "Text under the title", description),
];

export const contentSections: ContentSection[] = [
  // ── Whole site ──────────────────────────────────────────────
  {
    id: "global",
    page: "Whole website",
    title: "Buttons, call-to-action box and footer",
    description: "Text that appears on many pages.",
    fields: [
      text("global.navButton", "Header button", "Book Free Consultation"),
      text("global.primaryButton", "Main button text (hero, call-to-action box)", "Book Your Free Consultation"),
      text("global.mobileButton", "Sticky button on phones", "Book Your Free Consultation"),
      text("global.cta.title", "Call-to-action box: title", "Ready to accelerate your job search?"),
      area(
        "global.cta.description",
        "Call-to-action box: text",
        "Book a free, no-obligation consultation and let's build a plan to get you hired faster."
      ),
      text("global.cta.secondaryButton", "Call-to-action box: second button", "View Pricing"),
      lines("global.cta.assurances", "Call-to-action box: small ticks", [
        "Free 30-minute call",
        "No obligation",
        "Reply within 1 business day",
      ]),
      area(
        "global.footer.about",
        "Footer: short description",
        "Hands-on job search support, resume and LinkedIn optimization, and interview coaching — so you land offers faster."
      ),
    ],
  },

  // ── Homepage ────────────────────────────────────────────────
  {
    id: "home-hero",
    page: "Homepage",
    title: "Top banner (hero)",
    fields: [
      text("home.hero.badge", "Small badge above the headline", "Your Personal Career Agent"),
      text("home.hero.headlineStart", "Headline — start", "Land your next job faster with a"),
      text("home.hero.headlineHighlight", "Headline — coloured words", "career agent working for you"),
      text("home.hero.headlineEnd", "Headline — end", "— not the employer."),
      area(
        "home.hero.subtext",
        "Text under the headline",
        "I handle the job search grind — finding roles, tailoring applications, and coaching you through interviews — so you can focus on landing the offer."
      ),
      lines("home.hero.highlights", "Ticks under the text", [
        "Personalized job search strategy",
        "Done-for-you applications",
        "Real interview coaching",
      ]),
      text("home.hero.secondaryButton", "Second button", "Explore Services"),
      text("home.hero.footnote", "Small text under the buttons", "Free 30-minute call · No obligation · Replies within 1 business day"),
      text("home.hero.card.label", "Card: small label", "Your job search"),
      text("home.hero.card.title", "Card: title", "Handled end to end"),
      text("home.hero.card.status", "Card: status badge", "Active"),
      text("home.hero.card.step1", "Card: step 1", "Resume & LinkedIn rebuilt"),
      text("home.hero.card.step1Detail", "Card: step 1 detail", "ATS-optimized"),
      text("home.hero.card.step2", "Card: step 2", "Tailored applications sent"),
      text("home.hero.card.step2Detail", "Card: step 2 detail", "Every week"),
      text("home.hero.card.step3", "Card: step 3", "Interviews scheduled"),
      text("home.hero.card.step3Detail", "Card: step 3 detail", "With coaching"),
      text("home.hero.card.step4", "Card: step 4", "Offer negotiated"),
      text("home.hero.card.step4Detail", "Card: step 4 detail", "Your next role"),
      text(
        "home.hero.card.note",
        "Card: note at the bottom",
        "{ownerName} works on your search every week, so you can focus on interviews."
      ),
    ],
  },
  {
    id: "home-stats",
    page: "Homepage",
    title: "Numbers strip",
    description:
      "Only show numbers you can prove. Leave a number blank to hide it; leave all blank to hide the strip.",
    fields: [
      text("home.stats.1.value", "Number 1", "250+"),
      text("home.stats.1.label", "Number 1 label", "Clients supported"),
      text("home.stats.2.value", "Number 2", "3.2x"),
      text("home.stats.2.label", "Number 2 label", "Average interview rate increase"),
      text("home.stats.3.value", "Number 3", "18 days"),
      text("home.stats.3.label", "Number 3 label", "Average time to first interview"),
      text("home.stats.4.value", "Number 4", "4.9/5"),
      text("home.stats.4.label", "Number 4 label", "Average client rating"),
    ],
  },
  {
    id: "home-services",
    page: "Homepage",
    title: "Services section heading",
    description: "The services themselves are edited in Admin → Services.",
    fields: [
      ...heading(
        "home.services",
        "What I Offer",
        "Career services built to get you hired",
        "Every engagement is tailored to your background and goals — from a single resume rewrite to full done-for-you application management."
      ),
      text("home.services.link", "Link under the cards", "View all services"),
    ],
  },
  {
    id: "home-comparison",
    page: "Homepage",
    title: "Comparison (alone vs. with us)",
    description: "Leave a row's topic blank to hide that row.",
    fields: [
      ...heading(
        "home.comparison",
        "Why It Works",
        "Doing it alone vs. working with a career agent",
        "The difference isn't effort — it's having someone in your corner who knows how hiring actually works."
      ),
      text("home.comparison.aloneLabel", "Left column title", "On Your Own"),
      text("home.comparison.withLabel", "Right column title", "With {siteName}"),
      ...(
        [
          ["Finding relevant roles", "Hours scrolling job boards every week", "Curated roles matched to your goals, including unlisted openings"],
          ["Application quality", "One generic resume sent everywhere", "ATS-optimized resume tailored to each role"],
          ["Application volume", "A handful of applications a week, if you have time", "Consistent, done-for-you applications every week"],
          ["Interview prep", "Winging it and hoping for the best", "Structured coaching with real feedback before it counts"],
          ["Salary negotiation", "Accepting the first offer out of fear", "Data-backed negotiation strategy and scripts"],
        ] as const
      ).flatMap(([label, alone, withUs], i) => [
        text(`home.comparison.${i + 1}.label`, `Row ${i + 1}: topic`, label),
        text(`home.comparison.${i + 1}.alone`, `Row ${i + 1}: on your own`, alone),
        text(`home.comparison.${i + 1}.with`, `Row ${i + 1}: with us`, withUs),
      ]),
    ],
  },
  {
    id: "home-how",
    page: "Homepage",
    title: "How it works (4 steps)",
    fields: [
      ...heading(
        "home.how",
        "How It Works",
        "A simple, structured path to your next offer",
        "Four clear stages, with me doing the heavy lifting at every one."
      ),
      ...(
        [
          ["Free Consultation", "We discuss your background, target roles, and challenges to see if we're a good fit — no pressure, no obligation."],
          ["Strategy & Materials", "I rebuild your resume, LinkedIn, and application materials around what hiring managers and ATS systems actually look for."],
          ["Active Search", "I manage outreach and applications on your behalf every week, targeting roles that match your goals."],
          ["Interview & Offer", "You walk into interviews prepared and confident, with negotiation support ready for when the offer comes in."],
        ] as const
      ).flatMap(([title, description], i) => [
        text(`home.how.${i + 1}.title`, `Step ${i + 1}: title`, title),
        area(`home.how.${i + 1}.description`, `Step ${i + 1}: text`, description),
      ]),
    ],
  },
  {
    id: "home-sections",
    page: "Homepage",
    title: "Testimonials, blog and FAQ headings",
    fields: [
      ...heading(
        "home.testimonials",
        "Success Stories",
        "Real clients, real results",
        "A few of the professionals I've helped land offers over the past year."
      ),
      text("home.testimonials.link", "Testimonials: link", "Read more success stories"),
      ...heading(
        "home.blog",
        "From the Blog",
        "Job search advice you can actually use",
        "Practical, no-fluff guidance on resumes, LinkedIn, interviews, and salary negotiation."
      ),
      text("home.blog.link", "Blog: link", "Read more articles"),
      ...heading("home.faq", "Common Questions", "Before you book, here's what people usually ask"),
      text("home.faq.link", "FAQ: link", "See all FAQs"),
    ],
  },

  // ── Other pages ─────────────────────────────────────────────
  {
    id: "about",
    page: "About",
    title: "About page",
    fields: [
      text("about.hero.eyebrow", "Small label above the title", "About Me"),
      text("about.hero.title", "Page title", "Hi, I'm {ownerName}"),
      text("about.hero.description", "Text under the title", "{ownerTitle}"),
      text("about.heading", "Story heading", "I spent a decade on the other side of the hiring table."),
      md("about.body", "Your story", ABOUT_BODY),
      text("about.credentials.title", "Credentials box: title", "Credentials & Experience"),
      lines(
        "about.credentials",
        "Credentials box: items",
        [
          "10+ years in talent acquisition and recruiting",
          "250+ professionals placed across tech, finance, and operations",
          "Certified résumé writer and career coach",
          "Former in-house corporate recruiter — I know what hiring managers actually look for",
        ],
        "One per line. Only list things that are true and you can back up."
      ),
      text("about.cta.title", "Bottom box: title", "Let's talk about your career goals"),
      area("about.cta.description", "Bottom box: text", "Book a free consultation and let's see if we're the right fit to work together."),
    ],
  },
  {
    id: "services-page",
    page: "Services",
    title: "Services page",
    fields: pageHero(
      "services.hero",
      "Services",
      "Career services built around your goals",
      "From a single resume rewrite to full done-for-you application management — choose the level of support that fits your job search."
    ),
  },
  {
    id: "pricing-page",
    page: "Pricing",
    title: "Pricing page",
    fields: [
      ...pageHero(
        "pricing.hero",
        "Pricing",
        "Simple, transparent pricing",
        "Choose the level of support that fits your job search. Not sure which package is right? Book a free consultation and we'll figure it out together."
      ),
      text("pricing.faqTitle", "Questions section title", "Pricing Questions"),
    ],
  },
  {
    id: "testimonials-page",
    page: "Success Stories",
    title: "Success Stories page",
    fields: pageHero(
      "testimonials.hero",
      "Success Stories",
      "Real clients, real results",
      "A track record of helping professionals land interviews and offers faster."
    ),
  },
  {
    id: "blog-page",
    page: "Blog",
    title: "Blog page",
    fields: [
      ...pageHero(
        "blog.hero",
        "Blog",
        "Career advice that actually works",
        "Practical, no-fluff guidance on resumes, LinkedIn, interviews, and job search strategy."
      ),
      text("blog.post.relatedTitle", "Heading above the related articles", "Keep reading"),
      text("blog.post.ctaTitle", "Box under each post: title", "Ready to put this into practice?"),
      area(
        "blog.post.ctaDescription",
        "Box under each post: text",
        "Book a free consultation and let's apply these strategies to your specific job search."
      ),
    ],
  },
  {
    id: "faqs-page",
    page: "FAQs",
    title: "FAQs page",
    fields: [
      ...pageHero("faqs.hero", "FAQs", "Frequently Asked Questions", "Everything you need to know before booking a consultation."),
      text("faqs.cta.title", "Bottom box: title", "Still have questions?"),
      area("faqs.cta.description", "Bottom box: text", "Book a free consultation and we'll walk through everything together."),
    ],
  },
  {
    id: "contact-page",
    page: "Contact",
    title: "Contact page",
    fields: [
      ...pageHero(
        "contact.hero",
        "Contact",
        "Let's talk about your job search",
        "Have a question before booking a consultation? Send a message and I'll respond within one business day."
      ),
      text("contact.infoTitle", "Contact details heading", "Contact Information"),
    ],
  },
  {
    id: "book-page",
    page: "Book a Consultation",
    title: "Book a Consultation page",
    fields: [
      ...pageHero(
        "book.hero",
        "Book a Consultation",
        "Let's build your job search plan",
        "Send your details below and I'll personally reach out within one business day to schedule a time."
      ),
      text("book.form.title", "Form heading", "Prefer we reach out to you instead?"),
      area("book.form.text", "Form text", "Send your details and I'll personally follow up to schedule a time that works."),
    ],
  },
  {
    id: "privacy",
    page: "Legal",
    title: "Privacy Policy",
    fields: [
      text("legal.privacy.updated", "Last updated date", "November 8, 2026"),
      md("legal.privacy.body", "Policy text", PRIVACY),
    ],
  },
  {
    id: "terms",
    page: "Legal",
    title: "Terms & Conditions",
    fields: [
      text("legal.terms.updated", "Last updated date", "November 8, 2026"),
      md(
        "legal.terms.body",
        "Terms text",
        TERMS,
        "Keep the Paddle.com Merchant of Record sentence — Paddle requires it."
      ),
    ],
  },
  {
    id: "refund",
    page: "Legal",
    title: "Refund Policy",
    fields: [
      text("legal.refund.updated", "Last updated date", "November 8, 2026"),
      md(
        "legal.refund.body",
        "Refund policy text",
        REFUND,
        "Paddle requires a refund window of 14–90 days and does not allow 'no refunds'."
      ),
    ],
  },
];

export const CONTENT_PREFIX = "content.";

export const contentFields: Record<string, ContentField> = Object.fromEntries(
  contentSections.flatMap((s) => s.fields.map((f) => [f.key, f]))
);

export const MAX_LENGTH: Record<FieldType, number> = {
  text: 300,
  textarea: 2000,
  lines: 3000,
  markdown: 50000,
};
