import { ImageIcon, ShieldCheck } from "lucide-react";
import { toolPageConfigs } from "@/lib/tool-pages";

const year = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="border-t bg-muted/20">
      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 md:grid-cols-12 mb-10">

          {/* Brand */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md">
                <ImageIcon className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-tight" style={{ fontFamily: "var(--app-font-display)" }}>
                IMG<span className="text-gradient">SEO</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mb-5">
              Free image tools for web publishing: convert to WebP, compress to an exact size, check and rename — entirely in your browser.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Image files stay in your browser.
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-sm font-bold mb-4">Product</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {[
                { href: "/#tool", label: "Image Optimizer" },
                { href: toolPageConfigs["webp-converter"].path, label: "WebP Converter" },
                { href: "/image-seo-checker", label: "Image SEO Checker" },
                { href: "/seo-image-renamer", label: "SEO Image Renamer" },
                { href: "/compress-image-to-100kb", label: "Compress to 100KB" },
                { href: "/webp-to-jpg", label: "WebP to JPG" },
                { href: toolPageConfigs["online-image-compressor"].path, label: "Image Compressor" },
                { href: "/#features", label: "Features" },
                { href: "/#how-it-works", label: "How It Works" },
                { href: "/#faq", label: "FAQ" },
              ].map(({ href, label }) => (
                <li key={label}>
                  <a href={href} className="hover:text-foreground transition-colors">{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-sm font-bold mb-4">Learn</h4>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {[
                { href: "/blog", label: "Blog & Guides" },
                { href: "/image-seo", label: "Image SEO Guide" },
                { href: "/blog/image-file-names-local-seo", label: "Image File Names for Local SEO" },
                { href: "/blog/google-business-profile-photo-optimization", label: "Google Business Profile Photos" },
                { href: "/blog/webp-vs-jpg-local-seo", label: "WebP vs JPG for Rankings" },
                { href: "/blog/alt-text-local-seo-formula", label: "Writing ALT Text" },
              ].map(({ href, label }) => (
                <li key={label}>
                  <a href={href} className="hover:text-foreground transition-colors">{label}</a>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              Need photo GPS metadata? Our sister site{" "}
              <a href="https://freegeotagger.com/" className="font-semibold hover:text-foreground">FreeGeoTagger</a>{" "}
              handles geotagging in the browser.
            </p>
          </div>
        </div>

        <div className="border-t pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>&copy; {year} IMGSEO. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="/about" className="hover:text-foreground transition-colors">About</a>
            <a href="/contact" className="hover:text-foreground transition-colors">Contact</a>
            <a href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="/terms" className="hover:text-foreground transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
