import { Link } from "@tanstack/react-router";
import { useState } from "react";
import Logo from "./Logo";
import { signInHref, signOut, useUser } from "@/lib/store";

const NAV = [
  { to: "/entrainement/$epreuve", params: { epreuve: "comprehension-orale" }, label: "Écoute" },
  { to: "/entrainement/$epreuve", params: { epreuve: "comprehension-ecrite" }, label: "Lecture" },
  { to: "/expression-ecrite", label: "Écrit" },
  { to: "/expression-orale", label: "Oral" },
  { to: "/examen-blanc", label: "Examen blanc" },
  { to: "/guide-algerie", label: "Guide" },
  { to: "/tarifs", label: "Tarifs" },
] as const;

export default function Header() {
  const user = useUser();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#160f0d]/85 backdrop-blur">
      <div className="mx-auto flex h-[84px] max-w-[1500px] items-center justify-between px-4 sm:px-10">
        <Logo />
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} params={"params" in n ? n.params : undefined} className="text-[15px] font-semibold uppercase tracking-wide text-cream/90 hover:text-coral">
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/tableau-de-bord" className="text-[15px] font-semibold uppercase tracking-wide text-cream/90 hover:text-coral">
                Tableau de bord
              </Link>
              <button onClick={signOut} className="btn btn-ghost !py-2.5">
                Déconnexion
              </button>
            </>
          ) : (
            <a href={signInHref()} className="btn btn-coral !py-3">
              Se connecter
            </a>
          )}
        </nav>
        <button
          className="lg:hidden rounded-full border border-white/20 px-4 py-2 text-sm font-semibold"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          Menu
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-white/10 px-4 py-5 lg:hidden" onClick={() => setOpen(false)}>
          {NAV.map((n) => (
            <Link key={n.label} to={n.to} params={"params" in n ? n.params : undefined} className="font-semibold uppercase">
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/tableau-de-bord" className="font-semibold uppercase">
                Tableau de bord
              </Link>
              {user.admin && (
                <Link to="/admin" className="font-semibold uppercase text-coral">
                  Admin
                </Link>
              )}
              <button onClick={signOut} className="btn btn-ghost">
                Déconnexion
              </button>
            </>
          ) : (
            <a href={signInHref()} className="btn btn-coral">
              Se connecter
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
