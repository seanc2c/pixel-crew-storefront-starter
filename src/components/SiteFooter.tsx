import { getContent } from "@/lib/site-content";
import type { SiteContentMap } from "@/lib/types";
import Link from "next/link";

export function SiteFooter({ content }: { content: SiteContentMap }) {
  const year = new Date().getFullYear();
  const tagline = getContent(content, "footer_tagline", "");
  const legal = getContent(content, "footer_legal", `© ${year}`);
  const email = getContent(content, "contact_email", "");

  return (
    <footer className="border-t border-[color:var(--color-line)]">
      <div className="mx-auto max-w-6xl px-6 lg:px-10 py-10 grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
        <div>
          <div className="font-display text-2xl">{getContent(content, "site_name", "Storefront")}</div>
          {tagline && (
            <div className="mt-1 text-sm text-[color:var(--color-mute)]">{tagline}</div>
          )}
        </div>
        <ul className="flex sm:flex-col gap-4 text-sm font-mono uppercase tracking-wider">
          <li><Link href="/products" className="hover:text-[color:var(--color-accent)]">Shop</Link></li>
          <li><Link href="/about" className="hover:text-[color:var(--color-accent)]">About</Link></li>
          {email && (
            <li>
              <a href={`mailto:${email}`} className="hover:text-[color:var(--color-accent)]">
                Contact
              </a>
            </li>
          )}
        </ul>
        <div className="text-xs text-[color:var(--color-mute)] font-mono">
          {legal}
          <div className="mt-2 opacity-60">Built by Pixel Crew Labs</div>
        </div>
      </div>
    </footer>
  );
}
