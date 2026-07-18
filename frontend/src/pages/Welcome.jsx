import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  Code2,
  GraduationCap,
  Laptop,
  Layers,
  LogIn,
  MapPin,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import heroImage from "../assets/hero.png";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const highlights = [
  { icon: Users, value: "12k+", label: "Apprenants accompagnes", color: "sky" },
  { icon: Layers, value: "6", label: "Parcours actifs", color: "violet" },
  { icon: Award, value: "99%", label: "Satisfaction", color: "amber" },
  { icon: Bot, value: "24/7", label: "Tuteur IA", color: "green" },
];

const features = [
  {
    icon: Bot,
    title: "Tuteur IA Nova",
    desc: "Une assistance claire et rassurante pour aider chaque apprenant a avancer a son rythme.",
    className: "bg-violet/5 border-violet/20 text-violet-dark",
  },
  {
    icon: Code2,
    title: "Programmation progressive",
    desc: "Scratch, Python, robotique et logique algorithmique dans des parcours faciles a suivre.",
    className: "bg-sky/5 border-sky/20 text-sky-dark",
  },
  {
    icon: BarChart3,
    title: "Suivi pedagogique",
    desc: "Des tableaux de bord lisibles pour suivre les formations, activites et certificats.",
    className: "bg-green/5 border-green/20 text-green-dark",
  },
  {
    icon: ShieldCheck,
    title: "Cadre CNIPE",
    desc: "Une experience structuree, fiable et adaptee aux apprenants, formateurs et responsables.",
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
  "Creer un compte apprenant",
  "Choisir une formation",
  "Avancer avec les activites",
  "Obtenir un certificat",
];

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

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <motion.div
      variants={fadeUp}
      className={`rounded-2xl border border-${item.color}/20 bg-${item.color}/10 p-4 text-center shadow-sm`}
    >
      <div className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-${item.color} shadow-sm`}>
        <Icon size={20} />
      </div>
      <div className={`text-2xl font-black text-${item.color}`}>{item.value}</div>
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

export default function Welcome() {
  return (
    <main className="min-h-screen bg-page font-body text-ink">
      <section className="relative overflow-hidden border-b border-[#DDEBFF] bg-gradient-to-br from-[#F8FBFF] via-[#F0F7FF] to-[#F5F3FF]">
        <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-extrabold text-ink-soft md:flex">
            <a href="#parcours" className="transition hover:text-sky">Parcours</a>
            <a href="#pedagogie" className="transition hover:text-sky">Pedagogie</a>
            <a href="#cnipe" className="transition hover:text-sky">CNIPE</a>
          </nav>
          <Link
            to="/login"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-sky shadow-sm ring-1 ring-[#E8F0FE] transition hover:bg-[#F8FAFF]"
          >
            <LogIn size={17} />
            Connexion
          </Link>
        </header>

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.06fr_0.94fr] lg:px-8 lg:pb-20 lg:pt-14">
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
              Plateforme educative CNIPE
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
              SmartLearn Kids accompagne les apprenants dans la decouverte de la programmation,
              de l'IA et de la robotique avec des parcours suivis, des activites pratiques et un
              tuteur intelligent.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-green to-sky px-6 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(34,197,94,0.24)] transition hover:-translate-y-0.5"
              >
                Commencer maintenant
                <Rocket size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-extrabold text-sky shadow-sm ring-1 ring-[#E8F0FE] transition hover:-translate-y-0.5 hover:bg-[#F8FAFF]"
              >
                Acceder a mon espace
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
                        <div className="text-[11px] font-semibold text-ink-soft">Python debutant</div>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-green to-sky" />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-sky/10 p-3">
                        <div className="text-lg font-black text-sky">8</div>
                        <div className="text-[10px] font-bold text-ink-soft">Activites</div>
                      </div>
                      <div className="rounded-xl bg-amber/10 p-3">
                        <div className="text-lg font-black text-amber">3</div>
                        <div className="text-[10px] font-bold text-ink-soft">Badges</div>
                      </div>
                    </div>
                    <div className="mt-3 rounded-xl bg-violet/10 p-3 text-xs font-bold text-violet-dark">
                      Nova propose une astuce adaptee a l'exercice en cours.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="pedagogie" className="px-5 py-16 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerContainer}
          className="mx-auto max-w-7xl"
        >
          <motion.div variants={fadeUp} className="mb-8 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-sky">
              Experience pedagogique
            </span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-ink sm:text-4xl">
              Une interface homogene avec les espaces internes.
            </h2>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-ink-soft">
              La page d'accueil reprend les memes reperes visuels que le tableau de bord:
              cartes blanches, couleurs CNIPE, arrondis doux et lecture rapide.
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((item) => (
              <FeatureCard key={item.title} item={item} />
            ))}
          </div>
        </motion.div>
      </section>

      <section id="parcours" className="px-5 pb-16 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-[22px] bg-gradient-to-br from-sky to-violet p-7 text-white shadow-[0_12px_32px_rgba(59,127,245,0.22)]">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <GraduationCap size={26} />
            </div>
            <h2 className="text-2xl font-black">Parcours disponibles</h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-white/85">
              Des modules courts et progressifs pour construire les bases, pratiquer et valider
              les acquis.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {paths.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-[#E8F0FE]">
                  <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                    <Icon size={22} />
                  </div>
                  <div className="text-sm font-extrabold text-ink">{item.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="cnipe" className="px-5 pb-16 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[22px] bg-white p-7 shadow-sm ring-1 ring-[#E8F0FE]">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky/10 text-sky">
                <MapPin size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black text-ink">Un pilotage adapte aux agences</h2>
                <p className="text-sm font-semibold text-ink-soft">Apprenants, formateurs et responsables dans un meme outil.</p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {steps.map((step, index) => (
                <div key={step} className="flex items-center gap-3 rounded-2xl bg-[#F8FAFF] p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green to-sky text-xs font-black text-white">
                    {index + 1}
                  </span>
                  <span className="text-sm font-extrabold text-ink">{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[22px] bg-gradient-to-br from-orange to-amber p-7 text-white shadow-[0_12px_32px_rgba(249,115,22,0.2)]">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <Rocket size={25} />
            </div>
            <h2 className="text-2xl font-black">Pret a commencer ?</h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-white/90">
              Rejoignez la plateforme et continuez directement vers votre espace d'apprentissage.
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-orange shadow-sm transition hover:bg-orange/5"
            >
              Creer mon compte
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#DDEBFF] bg-white px-5 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <div className="text-sm font-semibold text-ink-faint">
            © {new Date().getFullYear()} SmartLearn Kids - Propulse par CNIPE.
          </div>
        </div>
      </footer>
    </main>
  );
}
