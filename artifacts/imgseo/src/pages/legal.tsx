import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SeoHead } from "@/components/seo/seo-head";

function LegalShell({ title, path, description, children }: { title: string; path: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SeoHead title={`${title} | IMGSEO`} description={description} path={path} />
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
        <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">IMGSEO</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900">{title}</h1>
          <div className="mt-8 space-y-7 text-sm leading-7 text-slate-600">{children}</div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" path="/privacy" description="IMGSEO privacy policy: images are processed in your browser and not uploaded; Google Analytics runs only with your consent.">
      <p><strong>Last updated: December 11, 2026.</strong> IMGSEO is operated by Jamshid Khan, who also runs FreeGeoTagger and GeoMapSuite. This policy describes what the site actually does; it is not legal advice.</p>
      <section><h2 className="text-xl font-black text-slate-900">Your images</h2><p className="mt-2">Conversion, compression, checking, renaming and resizing run in your browser using the Canvas API. Selected image files are not uploaded to an IMGSEO server, not stored by us, and downloads are created on your device. Closing the tab discards the working copies.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Google Analytics and cookies</h2><p className="mt-2">We use Google Analytics 4 (measurement ID G-P1P0LY627X) to count visits and see which tools are used, including anonymous tool-use and download events. Analytics storage is denied by default through Google Consent Mode; GA cookies are only set if you accept on the consent banner. We do not send filenames or image contents to Google Analytics. You can change your choice by clearing this site&apos;s data in your browser, which will show the banner again.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Optional location metadata</h2><p className="mt-2">The homepage optimizer includes an optional location-metadata step. If you open its map, map tiles load from OpenStreetMap infrastructure and a place search you type is sent to the public Nominatim service. Do not search for sensitive locations. No other tool sends your input anywhere.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Local storage</h2><p className="mt-2">Your consent choice is stored in your browser&apos;s local storage so we do not ask on every page. There are no IMGSEO accounts.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Contact</h2><p className="mt-2">Privacy questions: <a className="font-semibold text-violet-700 underline" href="mailto:contact@freegeotagger.com?subject=IMGSEO%20privacy">contact@freegeotagger.com</a> (shared inbox with our sister site; mention IMGSEO in the subject).</p></section>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell title="Terms of Service" path="/terms" description="IMGSEO terms of service for the free browser-based image converter, compressor, checker and renamer tools.">
      <p><strong>Last updated: December 11, 2026.</strong> These terms summarize use of the free IMGSEO browser tools and are informational, not legal advice.</p>
      <section><h2 className="text-xl font-black text-slate-900">Use of the tools</h2><p className="mt-2">You may use the tools for lawful image conversion, compression, checking, renaming and resizing. You are responsible for the files you select and for your right to publish the resulting images.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Results and limitations</h2><p className="mt-2">Outputs depend on browser support, source files and settings. Check downloaded files before publishing. IMGSEO does not guarantee a particular file size, visual result, search ranking or platform behavior, and the tools are provided as-is without warranties.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Third-party services</h2><p className="mt-2">Google Analytics (with consent) and, only if you open the optional map, OpenStreetMap/Nominatim are third-party services with their own terms.</p></section>
      <section><h2 className="text-xl font-black text-slate-900">Changes and contact</h2><p className="mt-2">The tools and these terms may change as features change. Questions: <a className="font-semibold text-violet-700 underline" href="mailto:contact@freegeotagger.com?subject=IMGSEO%20terms">contact@freegeotagger.com</a>.</p></section>
    </LegalShell>
  );
}
