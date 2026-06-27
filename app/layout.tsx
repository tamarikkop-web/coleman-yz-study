import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Y vs Z на работе | Coleman Group",
  description:
    "Лендинг-опрос HR-исследования Coleman Group о рабочих ожиданиях поколений Y и Z."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
