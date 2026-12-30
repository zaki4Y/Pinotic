import { useEffect } from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { LEGAL_DOCS, LegalDoc } from '../legal';
import { WHATSAPP_URL } from '../config';

interface LegalPageProps {
  doc: LegalDoc;
}

export function LegalPage({ doc }: LegalPageProps) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${doc.title} — PINOTIC`;
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const previousDescription = meta?.content;
    if (meta) meta.content = doc.description;
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== undefined) {
        meta.content = previousDescription;
      }
    };
  }, [doc]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E0E0D]">
      <header className="sticky top-0 z-40 border-b border-[#E5E3DC] bg-[#FAF9F6]/92 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.04em] text-[#0E0E0D]"
          >
            PINOTIC
          </a>
          <a
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DC] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#0E0E0D] hover:border-[#0E0E0D] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Retour à la boutique
          </a>
        </div>
      </header>

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
            Informations légales
          </span>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0E0E0D]">
            {doc.title}
          </h1>
          <p className="mt-2 text-[11px] text-[#6E6D66]">
            Dernière mise à jour : {doc.updated}
          </p>

          <div className="mt-8 space-y-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg sm:text-xl font-bold tracking-[-0.01em] text-[#0E0E0D]">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-sm text-[#5C5B57] leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-[#5C5B57] leading-relaxed">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[#E5E3DC] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-[#5C5B57] leading-relaxed">
              Une question sur cette page ou sur votre commande ?
            </p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0E0D] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] hover:bg-[#262624] transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4 text-[#B8A88A]" />
              WhatsApp
            </a>
          </div>
        </article>
      </main>

      <footer className="border-t border-[#E5E3DC] bg-[#F2F1EC]/70">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 flex flex-col items-center gap-4 text-[11px] text-[#6E6D66]">
          <nav
            aria-label="Informations légales"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {LEGAL_DOCS.map((item) => (
              <a
                key={item.slug}
                href={`/${item.slug}`}
                aria-current={item.slug === doc.slug ? 'page' : undefined}
                className={`hover:text-[#0E0E0D] transition-colors ${
                  item.slug === doc.slug
                    ? 'text-[#0E0E0D] font-semibold'
                    : 'underline underline-offset-4'
                }`}
              >
                {item.navLabel}
              </a>
            ))}
          </nav>
          <span>© {new Date().getFullYear()} PINOTIC — Casablanca, Maroc</span>
        </div>
      </footer>
    </div>
  );
}
