import { loadSiteContent, getContent } from "@/lib/site-content";

export const revalidate = 60;

export default async function AboutPage() {
  const content = await loadSiteContent();
  return (
    <article className="mx-auto max-w-2xl px-6 lg:px-10 py-16 lg:py-24">
      <span className="eyebrow">About</span>
      <h1 className="font-display text-[length:var(--text-display)] mt-3">
        {getContent(content, "about_heading", "About us.")}
      </h1>
      <div className="mt-8 text-lg text-[color:var(--color-ink-soft)] leading-relaxed whitespace-pre-wrap">
        {getContent(
          content,
          "about_body",
          "Tell our story here. Edit this in the Pixel Crew portal."
        )}
      </div>

      {(() => {
        const email = getContent(content, "contact_email", "");
        const phone = getContent(content, "contact_phone", "");
        const addr = getContent(content, "contact_address", "");
        if (!email && !phone && !addr) return null;
        return (
          <div className="mt-12 surface p-6">
            <span className="eyebrow">Get in touch</span>
            <ul className="mt-3 space-y-2 text-base">
              {email && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="font-mono hover:text-[color:var(--color-accent)]"
                  >
                    {email}
                  </a>
                </li>
              )}
              {phone && <li className="font-mono">{phone}</li>}
              {addr && (
                <li className="font-mono whitespace-pre-wrap">{addr}</li>
              )}
            </ul>
          </div>
        );
      })()}
    </article>
  );
}
