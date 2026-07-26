import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Home } from "lucide-react";

/**
 * PageHeader — composant réutilisable pour uniformiser les en-têtes de page
 *
 * Props :
 * - title        : string (titre principal)
 * - subtitle     : string (optionnel, sous-titre)
 * - breadcrumbs  : Array<{label: string, link?: string}> (fil d'Ariane)
 * - backTo       : string (optionnel, lien "Retour")
 * - backLabel    : string (optionnel, label du bouton retour)
 * - actions      : ReactNode (optionnel, boutons d'action dans le coin droit)
 * - className    : string (optionnel, classes supplémentaires)
 */
export default function PageHeader({
  title,
  subtitle,
  breadcrumbs = [],
  backTo,
  backLabel = "Retour",
  actions,
  className = "",
}) {
  return (
    <div className={`mb-5 lg:mb-6 ${className}`}>
      {/* Fil d'Ariane — visible sur tous les écrans */}
      {breadcrumbs.length > 0 && (
        <nav
          className="flex items-center gap-1.5 text-xs font-semibold text-ink-faint mb-3 flex-wrap"
          aria-label="Fil d'Ariane"
        >
          <Link
            to="/dashboard"
            className="hover:text-sky transition-colors flex items-center gap-1"
            aria-label="Accueil"
          >
            <Home size={12} />
          </Link>
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <span key={crumb.label + index} className="flex items-center gap-1.5">
                <ChevronRight size={10} className="text-ink-faint/40" />
                {crumb.link && !isLast ? (
                  <Link
                    to={crumb.link}
                    className="hover:text-sky transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={isLast ? "text-sky font-extrabold" : "text-ink-faint"}>
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      )}

      {/* Bouton retour + Titre + Actions */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {backTo && (
            <Link
              to={backTo}
              className="
                flex items-center gap-1.5 text-sm font-extrabold
                text-sky bg-sky/10 hover:bg-sky/20 active:bg-sky/30
                rounded-xl px-3 py-2 flex-shrink-0
                transition-all duration-150 ease-in-out
                border border-sky/20 hover:border-sky/30
              "
              aria-label={`Retour vers ${backLabel}`}
            >
              <ChevronLeft size={18} strokeWidth={3} />
              <span className="hidden sm:inline">{backLabel}</span>
            </Link>
          )}
          <div className="min-w-0">
            <h1 className="font-extrabold text-xl lg:text-2xl text-ink leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-ink-soft text-xs lg:text-sm mt-1 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-2 flex-shrink-0 self-end lg:self-start">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

