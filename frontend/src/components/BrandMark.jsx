import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function BrandMark({ to = "/", compact = false, inverse = false }) {
  const content = (
    <>
      <span className="brand-mark__icon" aria-hidden="true">
        <Sparkles size={compact ? 18 : 21} strokeWidth={2.4} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className={`block truncate font-extrabold ${compact ? "text-sm" : "text-[15px]"} ${inverse ? "text-white" : "text-ink"}`}>
          SmartLearn Kids
        </span>
        <span className={`mt-0.5 block text-[10px] font-bold ${inverse ? "text-white/70" : "text-ink-faint"}`}>
          by CNIPE
        </span>
      </span>
    </>
  );

  return to ? <Link to={to} className="inline-flex items-center gap-2.5">{content}</Link> : <div className="inline-flex items-center gap-2.5">{content}</div>;
}
