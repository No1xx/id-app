import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "IDRoute — A clear path to the ID you need",
    template: "%s — IDRoute",
  },
  description:
    "Independent navigation software that turns official identification rules into a step-by-step route. Not a government agency.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
