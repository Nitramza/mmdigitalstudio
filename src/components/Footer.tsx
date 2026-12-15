import { navItems, site } from "@/data/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-12 px-6 py-14 md:grid-cols-12 md:px-12 md:py-16 lg:px-16">
        <div className="md:col-span-6">
          <a href="#inicio" className="inline-flex min-h-11 items-center gap-2.5 text-body font-semibold tracking-tight">
            <span aria-hidden className="h-2 w-2 rotate-45 bg-accent" />
            {site.name}
          </a>
          <p className="mt-3 max-w-[36ch] text-small text-muted">{site.footer.description}</p>
        </div>

        <nav aria-label={site.footer.navTitle} className="md:col-span-3">
          <p className="mb-3 text-eyebrow font-medium text-accent-ink uppercase">{site.footer.navTitle}</p>
          <ul className="flex flex-col">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="inline-flex min-h-10 items-center text-small text-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="mb-3 text-eyebrow font-medium text-accent-ink uppercase">{site.footer.contactTitle}</p>
          <a
            href={`mailto:${site.contact.email}`}
            className="inline-flex min-h-10 items-center text-small break-all text-muted transition-colors hover:text-ink"
          >
            {site.contact.email}
          </a>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-2 px-6 py-6 text-small text-muted md:flex-row md:items-center md:justify-between md:px-12 lg:px-16">
          <span>
            © {year} {site.name}. {site.tagline}.
          </span>
          <a href="#inicio" className="inline-flex min-h-10 items-center transition-colors hover:text-ink">
            {site.footer.backToTop} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
