import { Link } from "@tanstack/react-router";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-page">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-4 py-14 sm:px-10 md:grid-cols-3">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-muted">
            La plateforme pour se préparer au TCF Canada en conditions réelles et viser le NCLC dont vous avez besoin.
          </p>
        </div>
        <div className="space-y-3">
          <p className="eyebrow">S&apos;entraîner</p>
          <ul className="space-y-2 text-muted">
            <li><Link to="/entrainement/$epreuve" params={{ epreuve: "comprehension-ecrite" }} className="hover:text-cream">Compréhension écrite</Link></li>
            <li><Link to="/entrainement/$epreuve" params={{ epreuve: "comprehension-orale" }} className="hover:text-cream">Compréhension orale</Link></li>
            <li><Link to="/expression-ecrite" className="hover:text-cream">Expression écrite</Link></li>
            <li><Link to="/expression-orale" className="hover:text-cream">Expression orale</Link></li>
            <li><Link to="/examen-blanc" className="hover:text-cream">Examen blanc complet</Link></li>
            <li><Link to="/" hash="nclc" className="hover:text-cream">Calculateur NCLC</Link></li>
            <li><Link to="/guide-algerie" className="hover:text-cream">Passer le TCF en Algérie</Link></li>
          </ul>
        </div>
        <div className="space-y-3">
          <p className="eyebrow">Compte</p>
          <ul className="space-y-2 text-muted">
            <li><Link to="/tarifs" className="hover:text-cream">Tarifs</Link></li>
            <li><Link to="/connexion" className="hover:text-cream">Connexion</Link></li>
            <li><Link to="/tableau-de-bord" className="hover:text-cream">Tableau de bord</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/5 px-4 py-6 text-center text-sm text-dim">
        © {new Date().getFullYear()} TCFreussi. Plateforme indépendante, non affiliée à France Éducation international ni à IRCC.
      </p>
    </footer>
  );
}
