import type { Metadata } from "next";
import "./globals.css";
import "./concepts.css";
export const metadata: Metadata = {
  title: "Ritx · DSA Practice Tracker",
  description: "A public DSA practice library with a personal problem tracker, revision and learning analytics.",
  icons: {icon:"/favicon.svg"},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
