import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Lightbulb, Sparkles } from "lucide-react";
import BrandMark from "../components/BrandMark";

const benefits = [
  { icon: BookOpen, text: "Apprendre" },
  { icon: Lightbulb, text: "Explorer" },
  { icon: Sparkles, text: "Grandir" },
];

export default function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="auth-shell">
      <section className="auth-panel auth-panel--brand">
        <BrandMark />
        <div className="relative max-w-lg">
          <span className="absolute -left-5 -top-8 h-3 w-3 rounded-full bg-[#ff8d79]" aria-hidden="true" />
          <span className="absolute right-8 top-0 h-4 w-4 rounded-full bg-[#9ee5c5]" aria-hidden="true" />
          <p className="auth-eyebrow text-primary-dark/70">SmartKids</p>
          <h1 className="mt-4 text-3xl font-black leading-tight text-ink lg:text-5xl">
            Apprends, explore et construis ton avenir. ✨
          </h1>
          <p className="mt-5 max-w-md text-sm font-semibold leading-6 text-ink-soft">
            Ton espace pour apprendre à ton rythme, progresser et révéler ton potentiel. 🚀
          </p>
          <div className="mt-9 grid gap-3">
            {benefits.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm font-bold text-ink/80">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/75 text-primary shadow-sm ring-1 ring-white/90"><Icon size={17} /></span>
                {text}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs font-semibold text-ink-soft/70">Plateforme pédagogique CNIPE</p>
      </section>

      <section className="auth-panel auth-panel--form">
        <div className="w-full max-w-[480px]">
          <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm font-bold text-ink-soft transition hover:text-[#1695c2]">
            <ArrowLeft size={17} /> Retour a l'accueil
          </Link>
          <div className="mb-7 lg:hidden"><BrandMark /></div>
          <div className="mb-8">
            <p className="auth-eyebrow text-primary">{eyebrow}</p>
            <h2 className="mt-3 text-2xl font-black text-ink sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-md text-sm font-semibold leading-6 text-ink-soft">{description}</p>
          </div>
          {children}
          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-sm font-semibold text-ink-soft">{footer}</div>
        </div>
      </section>
    </main>
  );
}
