import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  ChevronRight,
  Code2,
  GraduationCap,
  Laptop,
  Layers,
  LogIn,
  MessageSquare,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import heroImage from "../assets/hero.png";
import Mascot from "../components/Mascot";

/* ── Animations ── */
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const scaleIn = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1 },
};

/* ── Data ── */
const highlights = [
  { icon: Users, value: "12k+", label: "Apprenants accompagnés", color: "sky" },
  { icon: Layers, value: "6", label: "Parcours actifs", color: "violet" },
  { icon: Award, value: "99%", label: "Satisfaction", color: "amber" },
  { icon: Bot, value: "24/7", label: "Tuteur IA Nova", color: "green" },
];

const features = [
  {
    icon: Bot,
    title: "Tuteur IA Nova",
    desc: "Une assistance claire et rassurante pour aider chaque apprenant à avancer à son rythme, avec des réponses basées sur le contenu réel des cours.",
    className: "bg-violet/5 border-violet/20 text-violet-dark",
  },
  {
    icon: Code2,
    title: "Programmation progressive",
    desc: "Scratch, Python, robotique et logique algorithmique dans des parcours faciles à suivre, adaptés aux débutants comme aux avancés.",
    className: "bg-sky/5 border-sky/20 text-sky-dark",
  },
  {
    icon: BarChart3,
    title: "Suivi pédagogique",
    desc: "Des tableaux de bord lisibles pour suivre les formations, activités et certificats en temps réel.",
    className: "bg-green/5 border-green/20 text-green-dark",
  },
  {
    icon: ShieldCheck,
    title: "Cadre CNIPE",
    desc: "Une expérience structurée, fiable et adaptée aux apprenants, formateurs et responsables d'agence.",
    className: "bg-orange/5 border-orange/20 text-orange-dark",
  },
];

const paths = [
  { icon: Laptop, label: "Scratch", color: "from-orange to-amber" },
  { icon: Code2, label: "Python", color: "from-sky to-violet" },
  { icon: Bot, label: "Robotique", color: "from-green to-sky" },
  { icon: GraduationCap, label: "IA", color: "from-violet-dark to-violet" },
];

const steps = [
  "Créer un compte apprenant",
  "Choisir une formation",
  "Avancer avec les activités",
  "Obtenir un certificat",
];

/* ── Logo ── */
function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-sky to-violet text-white shadow-[0_8px_20px_rgba(59,127,245,0.22)]">
        <Sparkles size={21} fill="currentColor" />
      </div>
      <div className="leading-tight">
        <div className={`text-[15px] font-extrabold ${light ? "text-white" : "text-ink"}`}>
          SmartLearn Kids
        </div>
        <div className={`mt-0.5 text-[10px] font-semibold ${light ? "text-white/75" : "text-ink-soft"}`}>
          by CNIPE
        </div>
      </div>
    </Link>
  );
}

/* ── Sub-components ── */
function StatCard({ item }) {
  const Icon = item.icon;
  return (
    <motion.div
      variants={fadeUp}
      className="rounded-2xl border p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      style={{ borderColor: `var(--color-${item.color})20`, backgroundColor: `var(--color-${item.color})10` }}
    >
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm" style={{ color: `var(--color-${item.color})` }}>
        <Icon size={20} />
      </div>
      <div className="text-2xl font-black" style={{ color: `var(--color-${item.color})` }}>{item.value}</div>
      <div className="mt-0.5 text-[11px] font-semibold text-ink-soft">{item.label}</div>
    </motion.div>
  );
}

function FeatureCard({ item }) {
  const Icon = item.icon;
  return (
    <motion.article
      variants={fadeUp}
      className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${item.className}`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
        <Icon size={23} />
      </div>
      <h3 className="text-base font-extrabold text-ink">{item.title}</h3>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-ink-soft">{item.desc}</p>
    </motion.article>
  );
}

/* ─── ChatPreview : aperçu du tuteur IA ─── */
function ChatPreview() {
  const messages = [
    { role: "user", text: "Explique-moi les boucles en Python" },
    { role: "ai", text: "Une boucle permet de répéter une action. Par exemple, avec `for i in range(5):` tu exécutes le code 5 fois. Tu veux un exemple concret ? 😊" },
  ];
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#E8F0FE]">
      <div className="mb-3 flex items-center gap-2.5 border-b border-[#F1F5F9] pb-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky to-violet text-white shadow-sm">
          <Mascot size={22} eyeColor="#fff" mouthColor="#fff" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-ink">Nova</div>
          <div className="text-[10px] font-semibold text-ink-soft">Tuteur IA · En ligne</div>
        </div>
        <span className="ml-auto flex items-center gap-1.5 rounded-full bg-green/10 px-2.5 py-1 text-[10px] font-bold text-green">
          <span className="h-1.5 w-1.5 rounded-full bg-green" />
          Live 24/7
        </span>
      </div>
      <div className="flex flex-col gap-2.5">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${m.role === "ai" ? "bg-violet/10 text-violet-dark" : "bg-sky/10 text-sky"}`}>
              {m.role === "ai" ? "🤖" : "🦊"}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs font-semibold leading-relaxed ${m.role === "ai" ? "rounded-tl-sm bg-[#F8FAFF] text-ink ring-1 ring-[#E8F0FE]" : "rounded-tr-sm bg-gradient-to-r from-sky to-violet text-white"}`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#F8FAFF] px-3 py-2.5 ring-1 ring-[#E8F0FE]">
        <input
          readOnly
          placeholder="Pose une question à Nova..."
          className="flex-1 bg-transparent text-xs font-semibold text-ink-soft outline-none placeholder:text-ink-faint"
        />
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky to-violet text-white shadow-sm">
          <ChevronRight size={14} />
        </div>
      </div>
    </div>
  );
}

/* ─── Welcome Page ─── */
export default function Welcome() {
  return (
    <main className="min-h-screen bg-page font-body text-ink">

      {/* ────── HERO ────── */}
      <section className="relative overflow-hidden border-b border-[#DDEBFF] bg-gradient-to-br from-[#F8FBFF] via-[#F0F7FF] to-[#F5F3FF]">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-sky/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-violet/5 blur-3xl" />

        <header className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-extrabold text-ink-soft md:flex" aria-label="Navigation principale">
            <a href="#fonctionnement" className="transition hover:text-sky">Fonctionnement</a>
            <a href="#parcours" className="transition hover:text-sky">Parcours</a>
            <a href="#tuteur-ia" className="transition hover:text-sky">Tuteur IA</a>
            <a href="#pedagogie" className="transition hover:text-sky">Pédagogie</a>
          </nav>
          <Link
            to="/login"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-sky shadow-sm ring-1 ring-[#E8F0FE] transition hover:bg-[#F8FAFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
            aria-label="Se connecter"
          >
            <LogIn size={17} />
            Connexion
          </Link>
        </header>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.06fr_0.94fr] lg:px-8 lg:pb-20 lg:pt-14">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="max-w-3xl"
          >
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-sky/20 bg-white px-3 py-1.5 text-xs font-extrabold text-sky shadow-sm"
            >
              <Building2 size={15} />
              Plateforme éducative CNIPE
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-5 max-w-3xl text-4xl font-black leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
            >
              Apprendre le code avec un cadre simple, clair et motivant.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-2xl text-base font-semibold leading-relaxed text-ink-soft sm:text-lg"
            >
              SmartLearn Kids accompagne les apprenants dans la découverte de la programmation,
              de l'IA et de la robotique avec des parcours suivis, des activités pratiques et un
              tuteur intelligent disponible 24h/24.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-green to-sky px-6 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(34,197,94,0.24)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
              >
                Commencer maintenant
                <Rocket size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-sky shadow-sm ring-1 ring-[#E8F0FE] transition hover:-translate-y-0.5 hover:bg-[#F8FAFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
              >
                Accéder à mon espace
                <ArrowRight size={18} />
              </Link>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4"
            >
              {highlights.map((item) => (
                <StatCard key={item.label} item={item} />
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="relative"
          >
            <div className="rounded-[28px] border border-[#DDEBFF] bg-white p-5 shadow-[0_24px_64px_rgba(59,127,245,0.14)]">
              <div className="rounded-[22px] bg-gradient-to-br from-[#1E3A8A] via-sky to-violet p-5 text-white">
                <div className="mb-5 flex items-center justify-between">
                  <Logo light />
                  <span className="rounded-xl bg-white/15 px-3 py-1 text-xs font-extrabold">
                    Live
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-[0.85fr_1.15fr]">
                  <div className="flex min-h-52 items-center justify-center rounded-2xl bg-white/10 p-5">
                    <img
                      src={heroImage}
                      alt="Interface SmartLearn Kids"
                      className="max-h-48 w-full object-contain drop-shadow-2xl"
                    />
                  </div>
                  <div className="rounded-2xl bg-white p-4 text-ink shadow-sm">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green/10 text-green">
                        <CheckCircle2 size={20} />
                      </div>
                      <div>
                        <div className="text-sm font-extrabold">Progression</div>
                        <div className="text-[11px] font-semibold text-ink-soft">Python débutant</div>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-green to-sky" />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-sky/10 p-3">
                        <div className="text-lg font-black text-sky">8</div>
                        <div className="text-[10px] font-bold text-ink-soft">Activités</div>
                      </div>
                      <div className="rounded-xl bg-amber/10 p-3">
                        <div className="text-lg font-black text-amber">3</div>
                        <div className="text-[10px] font-bold text-ink-soft">Badges</div>
                      </div>
                    </div>
                    <div className="mt-3 rounded-xl bg-violet/10 p-3 text-xs font-bold text-violet-dark">
                      Nova propose une astuce adaptée à l'exercice en cours.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ────── FONCTIONNEMENT ────── */}
      <section id="fonctionnement" className="px-5 py-16 lg:px-8 scroll-mt-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer}
          className="mx-auto max-w-7xl"
        >
          <motion.div variants={fadeUp} className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-sky">
              Comment ça marche
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Un parcours en toute simplicité
            </h2>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-ink-soft">
              De l'inscription à l'obtention de ton certificat, chaque étape est conçue
              pour te guider pas à pas.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <motion.div
                key={step}
                variants={fadeUp}
                className="relative rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-[#E8F0FE] transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky to-violet text-lg font-black text-white shadow-md">
                  {index + 1}
                </div>
                <h3 className="text-sm font-extrabold text-ink">{step}</h3>
                {index < steps.length - 1 && (
                  <div className="mt-4 hidden text-ink-faint lg:block">
                    <ArrowRight size={20} className="mx-auto" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ────── TUTEUR IA ────── */}
      <section id="tuteur-ia" className="border-y border-[#DDEBFF] bg-white px-5 py-16 lg:px-8 scroll-mt-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer}
          className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]"
        >
          <motion.div variants={fadeUp}>
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-violet">
              Intelligence Artificielle
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Ton tuteur IA disponible <span className="text-violet">24h/24</span>
            </h2>
            <p className="mt-4 text-sm font-semibold leading-relaxed text-ink-soft">
              Nova est un tuteur intelligent intégré à chaque formation. Il répond à tes questions,
              t'explique les concepts pas à pas et te donne des exemples concrets basés sur le
              contenu réel de tes cours.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                { icon: MessageSquare, text: "Pose des questions en langage naturel" },
                { icon: Star, text: "Reçois des explications adaptées à ton niveau" },
                { icon: CheckCircle2, text: "Obtiens des astuces personnalisées selon ta progression" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.text} className="flex items-center gap-3 text-sm font-semibold text-ink">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet/10 text-violet-dark">
                      <Icon size={16} />
                    </span>
                    {item.text}
                  </li>
                );
              })}
            </ul>
            <Link
              to="/register"
              className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-violet to-sky px-5 text-sm font-extrabold text-white shadow-[0_6px_20px_rgba(139,92,246,0.3)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
            >
              Essayer Nova gratuitement
              <Rocket size={17} />
            </Link>
          </motion.div>

          <motion.div variants={scaleIn} className="relative">
            <div className="rounded-[22px] border border-[#E8F0FE] bg-gradient-to-br from-[#F8FAFF] to-[#F5F3FF] p-5 shadow-lg">
              <ChatPreview />
            </div>
            <div className="pointer-events-none absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-violet/10 blur-2xl" />
          </motion.div>
        </motion.div>
      </section>

      {/* ────── PÉDAGOGIE ────── */}
      <section id="pedagogie" className="px-5 py-16 lg:px-8 scroll-mt-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer}
          className="mx-auto max-w-7xl"
        >
          <motion.div variants={fadeUp} className="mb-10 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-sky">
              Fonctionnalités
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Tout ce dont tu as besoin pour apprendre
            </h2>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-ink-soft">
              Une plateforme complète avec des outils pensés pour les apprenants, les formateurs
              et les responsables d'agence.
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((item) => (
              <FeatureCard key={item.title} item={item} />
            ))}
          </div>
        </motion.div>
      </section>

      {/* ────── PARCOURS ────── */}
      <section id="parcours" className="px-5 pb-16 lg:px-8 scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer}
            className="rounded-[22px] bg-gradient-to-br from-sky to-violet p-7 text-white shadow-[0_12px_32px_rgba(59,127,245,0.22)]"
          >
            <motion.div variants={fadeUp}>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <GraduationCap size={26} />
              </div>
              <h2 className="text-2xl font-black">Parcours disponibles</h2>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-white/85">
                Des modules courts et progressifs pour construire les bases, pratiquer et valider
                les acquis.
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer}
            className="grid gap-3 sm:grid-cols-4"
          >
            {paths.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  variants={fadeUp}
                  className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-[#E8F0FE] transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                    <Icon size={22} />
                  </div>
                  <div className="text-sm font-extrabold text-ink">{item.label}</div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ────── CTA FINAL ────── */}
      <section className="border-t border-[#DDEBFF] px-5 pb-16 pt-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-[28px] bg-gradient-to-br from-sky to-violet p-8 text-white shadow-[0_16px_48px_rgba(59,127,245,0.22)] sm:p-12">
            <div className="mx-auto max-w-2xl text-center">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={staggerContainer}
              >
                <motion.div variants={fadeUp} className="mb-4 flex justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                    <Rocket size={30} />
                  </div>
                </motion.div>
                <motion.h2 variants={fadeUp} className="text-3xl font-black sm:text-4xl">
                  Prêt à commencer l'aventure ?
                </motion.h2>
                <motion.p variants={fadeUp} className="mt-3 text-base font-semibold leading-relaxed text-white/85">
                  Rejoins des milliers d'apprenants et découvre la programmation, l'IA et la robotique
                  avec un accompagnement personnalisé.
                </motion.p>
                <motion.div variants={fadeUp} className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    to="/register"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-7 text-sm font-extrabold text-sky shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Créer mon compte gratuitement
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white/15 px-7 text-sm font-extrabold text-white ring-1 ring-white/30 transition hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    J'ai déjà un compte
                    <ArrowRight size={18} />
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ────── FOOTER ────── */}
      <footer className="border-t border-[#DDEBFF] bg-white px-5 py-10 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <div className="flex flex-wrap gap-5 text-sm font-semibold text-ink-soft">
            <a href="#fonctionnement" className="transition hover:text-sky">Fonctionnement</a>
            <a href="#parcours" className="transition hover:text-sky">Parcours</a>
            <a href="#tuteur-ia" className="transition hover:text-sky">Tuteur IA</a>
            <a href="#pedagogie" className="transition hover:text-sky">Pédagogie</a>
          </div>
          <div className="text-sm font-semibold text-ink-faint">
            © {new Date().getFullYear()} SmartLearn Kids · Propulsé par CNIPE.
          </div>
        </div>
      </footer>
    </main>
  );
}
