import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./portada-fuentes.css";
import "./noche.css";
import "./temas.css";
import "./acciones.css";
import "./recorrido.css";
import "./wrapped.css";

export const metadata: Metadata = {
  title: "2027 · TELUS Digital",
  description: "Guardá un deseo para 2027 y encontrá con quién dar el primer paso en TELUS Digital.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090e24",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
