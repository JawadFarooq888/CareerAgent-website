export function PublishedBadge({ published }: { published: boolean }) {
  return (
    <span
      className={
        published
          ? "rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700"
          : "rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600"
      }
    >
      {published ? "Published" : "Hidden"}
    </span>
  );
}
