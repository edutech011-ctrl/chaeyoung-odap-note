import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "채영이의 오답노트",
  description: "중학교 문제 사진을 업로드하면 AI가 유사 문제를 만들어줍니다",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full bg-white">{children}</body>
    </html>
  );
}
