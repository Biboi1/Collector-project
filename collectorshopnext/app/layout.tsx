import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Providers } from "./providers"; // <--- Import du fichier créé à l'étape 1

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Collector Shop",
  description: "POC Microservices - Next.js + Symfony",
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="fr">
      <body className={inter.className}>
      {/* On enveloppe tout le body (ou juste le contenu) avec le Provider */}
      <Providers>
        <nav className="bg-gray-800 text-white p-4">
          <div className="container mx-auto flex justify-between items-center">
            <Link href="/" className="text-xl font-bold">Collector Shop</Link>
            <div className="text-sm text-gray-400">
              POC Microservices
            </div>
          </div>
        </nav>
        <main className="container mx-auto p-4">
          {children}
        </main>
      </Providers>
      </body>
      </html>
  );
}