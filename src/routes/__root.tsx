import { HeadContent, Link, Scripts, createRootRoute } from "@tanstack/react-router";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TCFreussi | Préparation au TCF Canada" },
      {
        name: "description",
        content:
          "Entraînez-vous au TCF Canada en conditions réelles : séries chronométrées, score sur 699, conversion NCLC, examinateur oral IA et suivi de progression.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@600;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <section className="hero-glow grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <h1 className="text-4xl font-semibold">Page introuvable</h1>
        <Link to="/" className="btn btn-coral mt-8">
          Retour à l&apos;accueil
        </Link>
      </div>
    </section>
  );
}
