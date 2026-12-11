import { useState } from "react";
import { Minus, Plus } from "lucide-react";

const faqs = [
  {
    category: "About IMGSEO",
    q: "Does this tool upload my images anywhere?",
    a: "No. Every image is processed entirely inside your browser using the HTML5 Canvas API. They are never sent to any server, stored, or visible to anyone but you. When you close the tab, all data is gone.",
  },
  {
    category: "About IMGSEO",
    q: "Is IMGSEO completely free?",
    a: "Yes, the tools are free with no account and no daily cap. Very large batches depend on your device memory, since processing happens locally.",
  },
  {
    category: "About IMGSEO",
    q: "What image formats does IMGSEO support?",
    a: "JPG, PNG and WebP work in every modern browser. Other formats your browser can decode may also open, but support varies — HEIC in particular only works where the browser supports it. Output formats are WebP, JPEG or PNG.",
  },
  {
    category: "Image SEO",
    q: "How does image SEO improve Google ranking?",
    a: "Descriptive filenames, honest alt text and relevant page context help Google understand an image. Smaller, right-sized files help page speed, which matters for user experience and Core Web Vitals. No single image tweak guarantees rankings.",
  },
  {
    category: "Image SEO",
    q: "What is image SEO?",
    a: "Image SEO is preparing images for publishing: descriptive filenames, useful alt text, right dimensions, a modern format and a sensible file size, placed in relevant page content.",
  },
  {
    category: "Image SEO",
    q: "What image format is best for a website?",
    a: "WebP is usually smaller than JPG or PNG at similar quality and is supported by all modern browsers. Use JPG where a platform requires it, such as Google Business Profile photos, and PNG when you need lossless transparency.",
  },
  {
    category: "Image SEO",
    q: "How do I reduce image size with minimal quality loss?",
    a: "Resize to the dimensions you will display, then compress around 75–85% quality and preview the result. The right setting depends on the photo; the tool shows the measured output size before download.",
  },
  {
    category: "Google Business Profile",
    q: "Can I use this for Google Business Profile photos?",
    a: "Yes. Google Business Profile accepts JPG or PNG photos between 10KB and 5MB, at least 720×720px. Use our GBP photo size tool to resize, then compress if needed and give the file a descriptive name.",
  },
  {
    category: "Google Business Profile",
    q: "Does geotagging photos help Google rankings?",
    a: "Google has said it does not use EXIF GPS data for Search ranking, so treat geotagging as record-keeping, not an SEO tactic. If you want location metadata in your files, our sister site FreeGeoTagger does it in the browser.",
  },
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border/50 last:border-0" data-testid={`faq-item-${index}`}>
      <button
        onClick={() => setOpen((value) => !value)}
        className="group flex w-full items-center justify-between gap-5 py-5 text-left"
        aria-expanded={open}
      >
        <span className={`text-base font-bold leading-snug transition-colors duration-150 ${open ? "text-primary" : "group-hover:text-primary"}`}>
          {q}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
            open
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
          }`}
        >
          {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
      </button>
      {open && (
        <div className="overflow-hidden">
          <div className="border-l-2 border-primary/30 pb-5 pl-4">
            <p className="text-sm leading-relaxed text-muted-foreground">{a}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function FAQ() {
  return (
    <section id="faq" className="bg-background py-24">
      <div className="container mx-auto px-4">
        <div className="mb-14 text-center">
          <p className="eyebrow mb-3">Got questions?</p>
          <h2 className="mb-4 text-3xl font-black tracking-tight md:text-4xl lg:text-5xl">Frequently Asked Questions</h2>
          <p className="mx-auto max-w-xl text-lg text-muted-foreground">
            Everything you need to know about IMGSEO and image SEO.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          {faqs.map((faq, index) => (
            <FAQItem key={faq.q} q={faq.q} a={faq.a} index={index} />
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-xl overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-violet-500 to-indigo-600 p-8 text-center text-white">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest opacity-70">Ready to start?</p>
          <h3 className="mb-2 text-2xl font-extrabold">Optimize your images for free</h3>
          <p className="mb-6 text-sm opacity-75">No account. No upload.</p>
          <a
            href="#tool"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-violet-700 shadow-lg transition-colors hover:bg-white/90"
          >
            Launch Free Tool →
          </a>
        </div>
      </div>
    </section>
  );
}
