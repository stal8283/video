"use client";
import Link from "next/link";
import { useState } from "react";
import Logo from "./Logo";
import { signOut, useUser } from "@/lib/store";

const NAV = [
  { href: "/entrainement/comprehension-ecrite", label: "Compréhension écrite" },
  { href: "/entrainement/comprehension-orale", label: "Compréhension orale" },
  { href: "/tarifs", label: "Tarifs" },
];

export default function Header() {
  const user = useUser();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#160f0d]/85 backdrop-blur">
      <div className="mx-auto flex h-[84px] max-w-[1500px] items-center justify-between px-4 sm:px-10">
        <Logo />
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-[15px] font-semibold uppercase tracking-wide text-cream/90 hover:text-coral">
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/tableau-de-bord" className="text-[15px] font-semibold uppercase tracking-wide text-cream/90 hover:text-coral">
                Tableau de bord
              </Link>
              <button onClick={signOut} className="btn btn-ghost !py-2.5">
                Déconnexion
              </button>
            </>
          ) : (
            <Link href="/connexion" className="btn btn-coral !py-3">
              Commencer
            </Link>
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
            <Link key={n.href} href={n.href} className="font-semibold uppercase">
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/tableau-de-bord" className="font-semibold uppercase">
                Tableau de bord
              </Link>
              <button onClick={signOut} className="btn btn-ghost">
                Déconnexion
              </button>
            </>
          ) : (
            <Link href="/connexion" className="btn btn-coral">
              Commencer
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
