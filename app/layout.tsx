import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Portfolio | Turgut Hamid",
    template: "%s | Turgut Hamid",
  },
  description:
    "Professional portfolio showcasing my projects and skills in web development",
  keywords: ["portfolio", "web developer", "Next.js", "React", "TypeScript"],
  authors: [{ name: "Turgut Hamid" }],
  creator: "Turgut Hamid",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
