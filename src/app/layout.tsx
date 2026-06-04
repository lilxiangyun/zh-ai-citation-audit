import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "中文 AI 引用友好度体检器",
  description: "判断官网是否容易被中文 AI 找到、理解、信任和引用。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
