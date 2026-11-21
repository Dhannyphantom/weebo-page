import type { Metadata, Viewport } from "next";
import "@fontsource/outfit/latin-400.css";
import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-600.css";
import "@fontsource/doto/latin-700.css";
import "@fontsource/doto/latin-900.css";
import "./globals.css";
import { Cursor } from "@/components/Cursor";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#DCEFE3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          {/* Without scripts nothing waits for an intro or a scroll reveal. */}
          <style>{`#load{display:none}.rv,.eyb,.lede,.cta,.tags,.gx .gd>*,.gx .gi,.gx .gn{opacity:1!important;transform:none!important}.hero h1 .ch,.cd,.vs{transform:none!important}.gf{clip-path:none!important}.gf img{transform:none!important}`}</style>
        </noscript>
        <a href="#top" className="skip">
          Skip to content
        </a>
        <div id="sky" />
        <Cursor />
        {children}
      </body>
    </html>
  );
}
