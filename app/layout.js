import "./globals.css";
import ClientOnlyNav from "./components/client-only-nav";

function getMetadataBase() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) {
    return undefined;
  }
  try {
    return new URL(raw);
  } catch {
    return undefined;
  }
}

export const metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "Sketchboard",
    template: "%s | Sketchboard"
  },
  description: "A Next.js sketchboard inspired by collaborative whiteboard tools.",
  applicationName: "Sketchboard",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Sketchboard",
    description: "A collaborative-style whiteboard with roadmap and sketching experiences.",
    type: "website",
    url: "/"
  },
  twitter: {
    card: "summary_large_image",
    title: "Sketchboard",
    description: "A collaborative-style whiteboard with roadmap and sketching experiences."
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ClientOnlyNav />
        {children}
      </body>
    </html>
  );
}
