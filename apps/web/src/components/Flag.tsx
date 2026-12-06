/** علم دولة من /flags (رسومات flag-icons، رخصة MIT) */
export default function Flag({ slug, className = "h-5 w-7" }: { slug: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${slug}.svg`}
      alt=""
      aria-hidden="true"
      className={`shrink-0 rounded-[4px] object-cover ring-1 ring-ink/10 ${className}`}
    />
  );
}
