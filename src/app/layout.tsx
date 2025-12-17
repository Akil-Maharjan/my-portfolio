import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GlobalBackground from "@/components/GlobalBackground";
import { poppins, montserrat, inter, notoSans } from "./fonts";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const interFont = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: "Akil Maharjan - Full Stack Developer",
  description: "Passionate developer with expertise in modern web technologies",
  keywords: ["Full Stack Developer", "React", "Next.js", "TypeScript", "Node.js"],
  authors: [{ name: "Akil Maharjan" }],
  openGraph: {
    title: "Akil Maharjan - Full Stack Developer",
    description: "Passionate developer with expertise in modern web technologies",
    type: "website",
    url: "https://akilmaharjan.dev",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Akil Maharjan - Full Stack Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Akil Maharjan - Full Stack Developer",
    description: "Passionate developer with expertise in modern web technologies",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${montserrat.variable} ${inter.variable} ${notoSans.variable} scroll-smooth`}>
      <body className={`${interFont.className} bg-black text-white`}>
        <GlobalBackground />
        <div className="relative z-10">
          {children}
        </div>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </body>
    </html>
  );
}
