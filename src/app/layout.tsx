import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

// Work Sans é a fonte oficial da Propspeed (Brand Guidelines 2025). Licença OFL.
const workSans = localFont({
  src: [
    { path: "../fonts/WorkSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/WorkSans-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-work-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Performance runs deep · Propspeed independent campaign concept",
  description:
    "Independent campaign concept by AERA for Propspeed. Not an official Propspeed communication.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${workSans.variable} h-full antialiased`}>
      <body className="relative min-h-full bg-background text-foreground">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
