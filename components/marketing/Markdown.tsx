import ReactMarkdown, { type Components } from "react-markdown";
import { isSafeImageUrl } from "@/lib/uploads";

// Renders blog posts written in the admin editor. react-markdown never renders
// raw HTML and strips unsafe link protocols (e.g. javascript:), so admin text
// cannot inject scripts into the page.
const components: Components = {
  // The page title is the only h1, so headings in a post start at h2.
  h1: ({ children }) => <h2>{children}</h2>,
  a: ({ href, children }) => {
    const external = href?.startsWith("http");
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  img: ({ src, alt }) =>
    typeof src === "string" && isSafeImageUrl(src) ? (
      // eslint-disable-next-line @next/next/no-img-element -- uploaded images have no fixed size
      <img src={src} alt={alt ?? ""} loading="lazy" className="rounded-xl" />
    ) : null,
};

export function Markdown({ children }: { children: string }) {
  return <ReactMarkdown components={components}>{children}</ReactMarkdown>;
}
