import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ID App — Find your recommended ID path",
    template: "%s — ID App",
  },
  description:
    "A guided, nonpartisan tool for understanding identification requirements and the steps to get an ID.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
