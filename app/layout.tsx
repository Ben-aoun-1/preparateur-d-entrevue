import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ErrorBoundary from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Interview Simulator - AI-Powered Interview Practice",
  description: "Practice your interview skills with AI-powered feedback and evaluation. Get instant feedback on structure, relevance, and tone with our AI interviewer.",
  keywords: ["interview", "practice", "AI", "feedback", "job interview", "interview preparation", "career"],
  authors: [{ name: "Interview Simulator" }],
  openGraph: {
    title: "Interview Simulator - AI-Powered Interview Practice",
    description: "Practice your interview skills with AI-powered feedback and evaluation",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
