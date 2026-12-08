import Link from "next/link";
import "./globals.css";

export const metadata = { title: "KRS" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <nav style={{ display: "flex", gap: "16px", marginBottom: "20px", borderBottom: "1px solid #ddd", paddingBottom: "12px" }}>
          <Link href="/">Beranda</Link>
          <Link href="/krs">Kelola KRS</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}