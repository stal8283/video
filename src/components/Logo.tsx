import { Link } from "@tanstack/react-router";

export default function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="TCFreussi, accueil">
      <span
        className={`relative grid h-10 w-10 place-items-center rounded-[10px] font-head text-[20px] font-bold ${
          dark ? "bg-ink text-cream" : "bg-cream text-ink"
        }`}
      >
        T
        <span className="absolute right-[7px] top-[7px] h-2 w-2 rounded-full bg-coral" />
      </span>
      <span className={`font-head text-[21px] font-semibold ${dark ? "text-ink" : "text-cream"}`}>
        TCF<span className={`font-body font-normal ${dark ? "text-dim" : "text-muted"}`}>reussi</span>
      </span>
    </Link>
  );
}
