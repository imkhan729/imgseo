import { useMemo, useRef, useState } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SeoHead } from "@/components/seo/seo-head";
import { SimpleFormatConverter } from "@/components/tool/simple-format-converter";
import { track, trackDownload, trackToolUsed } from "@/lib/analytics";
import { CheckCircle2, Download, UploadCloud, XCircle } from "lucide-react";

export function Shell({
  title,
  description,
  path,
  h1,
  intro,
  children,
}: {
  title: string;
  description: string;
  path: string;
  h1: string;
  intro: string;
  children: React.ReactNode;
}) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: h1,
    url: `https://imageseo.cc${path}`,
    description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <SeoHead title={title} description={description} path={path} schema={schema} />
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
        <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">{h1}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{intro}</p>
        <div className="mt-8">{children}</div>
        <NextSteps current={path} />
      </main>
      <Footer />
    </div>
  );
}

const NEXT: Record<string, { href: string; label: string }[]> = {
  default: [
    { href: "/image-seo-checker", label: "Check your images" },
    { href: "/free-online-image-compressor", label: "Compress images" },
    { href: "/free-webp-converter", label: "Convert to WebP" },
    { href: "/seo-image-renamer", label: "Rename files for SEO" },
  ],
};

export function NextSteps({ current }: { current: string }) {
  const links = NEXT.default.filter((l) => l.href !== current);
  return (
    <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-bold text-slate-900">Next step</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="inline-block rounded-full bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-100"
            >
              {l.label} →
            </a>
          </li>
        ))}
        <li>
          <a href="/image-seo" className="inline-block rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">
            Image SEO checklist →
          </a>
        </li>
      </ul>
    </section>
  );
}

function DropZone({ onFiles, label }: { onFiles: (f: File[]) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        onFiles(Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/")));
      }}
      className={`rounded-3xl border-2 border-dashed p-10 text-center transition-colors ${drag ? "border-violet-500 bg-violet-50" : "border-slate-300 bg-white"}`}
    >
      <UploadCloud className="mx-auto h-10 w-10 text-violet-600" />
      <p className="mt-3 font-semibold text-slate-800">{label}</p>
      <p className="mt-1 text-sm text-slate-500">Files stay in your browser — nothing is uploaded.</p>
      <button
        onClick={() => ref.current?.click()}
        className="mt-4 rounded-full bg-violet-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-violet-500"
      >
        Choose images
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && onFiles(Array.from(e.target.files))}
      />
    </div>
  );
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });
}

/* ---------------- Image SEO Checker ---------------- */

interface CheckResult {
  name: string;
  size: number;
  width: number;
  height: number;
  format: string;
  score: number;
  issues: string[];
  passes: string[];
}

export function ImageSeoCheckerPage() {
  const [results, setResults] = useState<CheckResult[]>([]);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);

  const altFeedback = useMemo(() => {
    if (!alt.trim()) return null;
    const words = alt.trim().split(/\s+/).length;
    const issues: string[] = [];
    if (words < 4) issues.push("Very short — describe what is actually in the image.");
    if (alt.length > 150) issues.push("Over 150 characters — trim to the useful description.");
    if (/\b(image of|picture of|photo of)\b/i.test(alt)) issues.push('Drop "image of / photo of" — screen readers already announce it.');
    const repeated = alt.toLowerCase().split(/\W+/).filter(Boolean);
    if (new Set(repeated).size < repeated.length - 2) issues.push("Repeated words look like keyword stuffing.");
    return { words, chars: alt.length, issues };
  }, [alt]);

  async function analyze(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    trackToolUsed("image_seo_checker", files.length);
    track("checker_run", { file_count: files.length });
    const out: CheckResult[] = [];
    for (const file of files) {
      const issues: string[] = [];
      const passes: string[] = [];
      let score = 100;
      const base = file.name.replace(/\.[^.]+$/, "");
      if (/[A-Z]/.test(base)) { score -= 10; issues.push("Filename has uppercase letters — use lowercase."); } else passes.push("Lowercase filename");
      if (/[\s_]/.test(base)) { score -= 15; issues.push("Filename has spaces/underscores — use hyphens."); } else passes.push("Hyphenated filename");
      if (/^(img|dsc|pxl|screenshot|image|photo|untitled)[-_ ]?\d*$/i.test(base)) { score -= 25; issues.push("Generic camera filename — rename descriptively."); }
      if (base.length < 8) { score -= 10; issues.push("Filename is very short — add descriptive words."); }
      if (base.length > 70) { score -= 10; issues.push("Filename is long — keep it short and descriptive."); }
      if (file.size > 500 * 1024) { score -= 25; issues.push(`File is ${kb(file.size)} — compress before publishing.`); }
      else if (file.size > 200 * 1024) { score -= 12; issues.push(`File is ${kb(file.size)} — consider compressing.`); }
      else passes.push(`Light file (${kb(file.size)})`);
      const format = (file.type.split("/")[1] || "").toUpperCase();
      if (format === "PNG" && file.size > 200 * 1024) { score -= 10; issues.push("Large PNG — WebP or JPG is usually far smaller for photos."); }
      if (format === "WEBP" || format === "AVIF") passes.push(`Modern format (${format})`);
      let width = 0;
      let height = 0;
      try {
        const img = await loadImage(file);
        width = img.naturalWidth;
        height = img.naturalHeight;
        if (width > 2400) { score -= 10; issues.push(`${width}px wide — larger than most layouts need; resize.`); }
        else passes.push(`Dimensions ${width}×${height}`);
      } catch {
        score -= 20;
        issues.push("Browser could not decode this file.");
      }
      out.push({ name: file.name, size: file.size, width, height, format, score: Math.max(0, score), issues, passes });
    }
    setResults(out);
    setBusy(false);
  }

  return (
    <Shell
      title="Free Image SEO Checker — Filename, Size & Format | IMGSEO"
      description="Check image filenames, file size, dimensions and format for SEO in your browser. Free, no upload, no signup — with clear fixes for every issue found."
      path="/image-seo-checker"
      h1="Free Image SEO Checker"
      intro="Drop your images to audit the things you control before publishing: descriptive hyphenated filenames, sensible file size, right-sized dimensions and a modern format. Everything runs in your browser; files are not uploaded. Alt text is checked separately below because only you know what the image shows."
    >
      <DropZone onFiles={analyze} label={busy ? "Checking…" : "Drop images to check them"} />
      {results.length > 0 && (
        <div className="mt-6 space-y-4">
          {results.map((r) => (
            <article key={r.name} className="rounded-3xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="break-all font-bold text-slate-900">{r.name}</h2>
                <span className={`rounded-full px-3 py-1 text-sm font-black ${r.score >= 80 ? "bg-emerald-50 text-emerald-700" : r.score >= 55 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
                  {r.score}/100
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">{r.format} · {kb(r.size)}{r.width ? ` · ${r.width}×${r.height}px` : ""}</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {r.passes.map((p) => (
                  <li key={p} className="flex gap-2 text-emerald-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{p}</li>
                ))}
                {r.issues.map((p) => (
                  <li key={p} className="flex gap-2 text-rose-700"><XCircle className="mt-0.5 h-4 w-4 shrink-0" />{p}</li>
                ))}
              </ul>
            </article>
          ))}
          <p className="text-sm text-slate-600">
            Fix filenames with the <a className="font-semibold text-violet-700 underline" href="/seo-image-renamer">SEO image renamer</a>,
            weight with the <a className="font-semibold text-violet-700 underline" href="/free-online-image-compressor">compressor</a>,
            format with the <a className="font-semibold text-violet-700 underline" href="/free-webp-converter">WebP converter</a>.
          </p>
        </div>
      )}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Alt text check</h2>
        <p className="mt-1 text-sm text-slate-600">Paste the alt text you plan to use. Good alt text describes the image for people who cannot see it — write for them first.</p>
        <input
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="e.g. Barista pouring latte art into a ceramic cup"
          className="mt-3 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
        />
        {altFeedback && (
          <div className="mt-3 text-sm text-slate-700">
            <p>{altFeedback.words} words · {altFeedback.chars} characters</p>
            {altFeedback.issues.length ? (
              <ul className="mt-1 space-y-1 text-rose-700">{altFeedback.issues.map((i) => <li key={i}>• {i}</li>)}</ul>
            ) : (
              <p className="mt-1 text-emerald-700">Looks reasonable — specific, not stuffed.</p>
            )}
          </div>
        )}
      </section>
      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">What this checker can and cannot tell you</h2>
        <p>It checks the file itself: name, weight, dimensions and format. It cannot check the page around the image — whether width/height attributes are set, whether the image is lazy-loaded below the fold, or whether your alt text matches the picture. Use the <a className="font-semibold text-violet-700 underline" href="/image-seo">image SEO checklist</a> for the on-page half.</p>
        <p>There is no magic score that makes Google rank an image. Smaller files help page speed, descriptive filenames and alt text help Google understand the image, and relevant surrounding content does the rest.</p>
      </section>
    </Shell>
  );
}

/* ---------------- SEO Image Renamer ---------------- */

export function slugifyName(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function SeoImageRenamerPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [prefix, setPrefix] = useState("");
  const [pattern, setPattern] = useState("{prefix}-{name}-{n}");

  const renamed = useMemo(() => {
    const seen = new Map<string, number>();
    return files.map((file, i) => {
      const ext = (file.name.match(/\.[^.]+$/)?.[0] || "").toLowerCase();
      const base = slugifyName(file.name.replace(/\.[^.]+$/, "")) || "image";
      let name = pattern
        .replaceAll("{prefix}", slugifyName(prefix))
        .replaceAll("{name}", base)
        .replaceAll("{n}", String(i + 1));
      name = slugifyName(name) || `image-${i + 1}`;
      const count = (seen.get(name) || 0) + 1;
      seen.set(name, count);
      if (count > 1) name = `${name}-${count}`;
      return { file, newName: `${name}${ext}` };
    });
  }, [files, prefix, pattern]);

  async function downloadZip() {
    if (!renamed.length) return;
    trackToolUsed("seo_image_renamer", renamed.length);
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    renamed.forEach(({ file, newName }) => zip.file(newName, file));
    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "renamed-images.zip";
    a.click();
    URL.revokeObjectURL(a.href);
    trackDownload("seo_image_renamer", renamed.length);
  }

  return (
    <Shell
      title="SEO Image File Name Generator — Bulk Rename | IMGSEO"
      description="Bulk rename images with descriptive, lowercase, hyphenated SEO filenames in your browser. Free pattern-based renamer with ZIP download, no uploads."
      path="/seo-image-renamer"
      h1="SEO Image File Name Generator"
      intro="Google uses filenames as one small clue about what an image shows. Rename camera files like IMG_2041.jpg into short, descriptive, lowercase, hyphenated names before you upload them — in bulk, in your browser."
    >
      <DropZone onFiles={(f) => { setFiles(f); trackToolUsed("seo_image_renamer", f.length); }} label="Drop images to rename them" />
      <div className="mt-6 grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">
          Keyword / prefix (optional)
          <input value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="e.g. blue-running-shoes" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Pattern — {"{prefix}"} {"{name}"} {"{n}"}
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-normal" />
        </label>
      </div>
      {renamed.length > 0 && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6">
          <ul className="space-y-2 text-sm">
            {renamed.map(({ file, newName }) => (
              <li key={newName} className="flex flex-wrap gap-x-3">
                <span className="text-slate-400 line-through">{file.name}</span>
                <span className="font-semibold text-slate-900">{newName}</span>
              </li>
            ))}
          </ul>
          <button onClick={downloadZip} className="mt-5 inline-flex items-center gap-2 rounded-full bg-violet-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-violet-500">
            <Download className="h-4 w-4" /> Download renamed ZIP
          </button>
        </div>
      )}
      <section className="mt-8 space-y-3 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">How to name image files</h2>
        <p>Describe the image in a few words, lowercase, separated by hyphens: <code>barista-pouring-latte-art.webp</code>. Avoid keyword stuffing, dates you will regret, and names so long they become unreadable. Rename before uploading — changing a filename later changes its URL.</p>
      </section>
    </Shell>
  );
}

/* ---------------- Image Resizer (+ GBP preset) ---------------- */

export function ResizerTool({ defaultWidth = 1200, defaultHeight = 800, tool = "image_resizer" }: { defaultWidth?: number; defaultHeight?: number; tool?: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [width, setWidth] = useState(defaultWidth);
  const [height, setHeight] = useState(defaultHeight);
  const [lock, setLock] = useState(true);
  const [format, setFormat] = useState<"image/jpeg" | "image/webp" | "image/png">("image/jpeg");
  const [done, setDone] = useState<{ name: string; url: string; size: number }[]>([]);

  async function resize() {
    if (!files.length) return;
    trackToolUsed(tool, files.length);
    const out: { name: string; url: string; size: number }[] = [];
    for (const file of files) {
      const img = await loadImage(file);
      let w = Math.max(1, width);
      let h = Math.max(1, height);
      if (lock) {
        const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight, 1);
        w = Math.round(img.naturalWidth * scale);
        h = Math.round(img.naturalHeight * scale);
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      if (format === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, format, 0.85));
      if (!blob) continue;
      const ext = format === "image/jpeg" ? "jpg" : format.split("/")[1];
      out.push({ name: `${slugifyName(file.name.replace(/\.[^.]+$/, "")) || "image"}-${w}x${h}.${ext}`, url: URL.createObjectURL(blob), size: blob.size });
    }
    setDone(out);
  }

  return (
    <div>
      <DropZone onFiles={(f) => { setFiles(f); setDone([]); }} label="Drop images to resize them" />
      <div className="mt-6 flex flex-wrap items-end gap-4 rounded-3xl border border-slate-200 bg-white p-6">
        <label className="text-sm font-semibold text-slate-700">Width (px)
          <input type="number" value={width} min={1} onChange={(e) => setWidth(Number(e.target.value))} className="mt-1 block w-28 rounded-xl border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-semibold text-slate-700">Height (px)
          <input type="number" value={height} min={1} onChange={(e) => setHeight(Number(e.target.value))} className="mt-1 block w-28 rounded-xl border border-slate-300 px-3 py-2 font-normal" />
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
          <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> Keep aspect ratio (fit inside)
        </label>
        <label className="text-sm font-semibold text-slate-700">Format
          <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 font-normal">
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
          </select>
        </label>
        <button onClick={resize} disabled={!files.length} className="rounded-full bg-violet-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-40">
          Resize {files.length ? `${files.length} image${files.length > 1 ? "s" : ""}` : ""}
        </button>
      </div>
      {done.length > 0 && (
        <ul className="mt-6 space-y-2 rounded-3xl border border-slate-200 bg-white p-6 text-sm">
          {done.map((d) => (
            <li key={d.name} className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold text-slate-900">{d.name} <span className="font-normal text-slate-500">({kb(d.size)})</span></span>
              <a href={d.url} download={d.name} onClick={() => trackDownload(tool, 1)} className="inline-flex items-center gap-1 font-bold text-violet-700 hover:underline">
                <Download className="h-4 w-4" /> Download
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ImageResizerPage() {
  return (
    <Shell
      title="Free Image Resizer Online — Resize JPG, PNG, WebP | IMGSEO"
      description="Resize images to exact pixel dimensions in your browser. Free bulk image resizer with aspect-ratio lock and JPG, WebP or PNG output — no uploads."
      path="/image-resizer"
      h1="Free Image Resizer Online"
      intro="Resize photos to the dimensions your layout actually displays. Serving a 4000px camera file in a 800px slot wastes bandwidth and slows Largest Contentful Paint; resize first, then compress."
    >
      <ResizerTool />
      <section className="mt-8 space-y-3 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">Which size do you need?</h2>
        <p>See the <a className="font-semibold text-violet-700 underline" href="/image-size-for-website">image size for website guide</a> for hero, blog, product and social dimensions, then run the result through the <a className="font-semibold text-violet-700 underline" href="/free-online-image-compressor">compressor</a>.</p>
      </section>
    </Shell>
  );
}

export function GbpPhotoSizePage() {
  return (
    <Shell
      title="Google Business Profile Photo Size & Requirements | IMGSEO"
      description="Google Business Profile photo requirements: JPG or PNG, 10KB–5MB, at least 720×720px. Resize and prepare GBP photos free in your browser."
      path="/google-business-profile-photo-size"
      h1="Google Business Profile Photo Size"
      intro="Google's stated requirements for Business Profile photos are simple: JPG or PNG format, between 10KB and 5MB, and at least 720×720 pixels for a clear result. Prepare your photos to that spec below — resizing happens in your browser."
    >
      <ResizerTool defaultWidth={1080} defaultHeight={1080} tool="gbp_photo_resizer" />
      <section className="mt-8 space-y-3 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">GBP photo checklist</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Format: JPG or PNG (WebP is not accepted for profile photos).</li>
          <li>File size: 10KB to 5MB. If yours is heavier, use <a className="font-semibold text-violet-700 underline" href="/compress-image-to-200kb">compress to 200KB</a> after resizing.</li>
          <li>Dimensions: at least 720×720px; square or landscape crops display best.</li>
          <li>Use real photos of your business, team and work — stock-looking images perform worse with customers.</li>
          <li>Give the file a descriptive name before uploading with the <a className="font-semibold text-violet-700 underline" href="/seo-image-renamer">renamer</a>.</li>
        </ul>
        <p>One honest note: embedding GPS coordinates in photo EXIF data is not a confirmed Google ranking factor. If you still want location metadata for your own records, our sister site <a className="font-semibold text-violet-700 underline" href="https://freegeotagger.com/">FreeGeoTagger</a> does that in the browser.</p>
      </section>
    </Shell>
  );
}

/* ---------------- Converter pair pages ---------------- */

export function WebpToJpgPage() {
  return (
    <Shell
      title="WebP to JPG Converter — Free, No Upload | IMGSEO"
      description="Convert WebP images to JPG in your browser, in bulk, with ZIP download. Free WebP to JPG converter for software that cannot open WebP — no uploads."
      path="/webp-to-jpg"
      h1="WebP to JPG Converter"
      intro="Some older software, printers and upload forms still cannot open WebP. Convert WebP files back to universally supported JPG here — batch conversion, quality control and ZIP download, all in your browser."
    >
      <SimpleFormatConverter initialTargetFormat="image/jpeg" initialSourceFormat="WEBP" activeSourceExt="WEBP" activeTargetExt="JPG" />
      <section className="mt-8 space-y-3 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">WebP to JPG: what to know</h2>
        <p>JPG does not support transparency, so transparent areas become white. For logos and graphics with transparency, convert to PNG instead with the <a className="font-semibold text-violet-700 underline" href="/webp-to-png">WebP to PNG converter</a>. For websites, WebP is usually the better final format — see <a className="font-semibold text-violet-700 underline" href="/blog/does-webp-help-seo">does WebP help SEO?</a></p>
      </section>
    </Shell>
  );
}

export function WebpToPngPage() {
  return (
    <Shell
      title="WebP to PNG Converter — Keep Transparency | IMGSEO"
      description="Convert WebP to PNG in your browser and keep transparency. Free bulk WebP to PNG converter with ZIP download for editing and design workflows."
      path="/webp-to-png"
      h1="WebP to PNG Converter"
      intro="Convert WebP images to PNG when you need transparency preserved for editing, design tools or print workflows. Batch conversion runs locally in your browser with ZIP download."
    >
      <SimpleFormatConverter initialTargetFormat="image/png" initialSourceFormat="WEBP" activeSourceExt="WEBP" activeTargetExt="PNG" />
      <section className="mt-8 space-y-3 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">When PNG is the right output</h2>
        <p>PNG is lossless and keeps alpha transparency, but files are larger. Use it as an editing or master format, then publish a compressed WebP or JPG on the web with the <a className="font-semibold text-violet-700 underline" href="/free-webp-converter">WebP converter</a>.</p>
      </section>
    </Shell>
  );
}

/* ---------------- Guides / About / Contact ---------------- */

export function ImageSizeGuidePage() {
  const rows: [string, string, string][] = [
    ["Hero / banner", "1600–1920 × 900px", "Under 250KB after compression"],
    ["Blog content image", "1200 × 675px (16:9)", "Under 150KB"],
    ["Product photo", "1200 × 1200px", "Under 200KB"],
    ["Thumbnail / card", "600 × 400px", "Under 60KB"],
    ["Open Graph / social share", "1200 × 630px", "Under 300KB"],
    ["Google Business Profile", "1080 × 1080px (min 720×720)", "10KB–5MB, JPG/PNG"],
    ["Logo", "512 × 512px or SVG", "As small as possible"],
  ];
  return (
    <Shell
      title="Best Image Size for a Website (2026 Guide) | IMGSEO"
      description="Recommended image dimensions and file sizes for heroes, blog posts, products, thumbnails and social sharing — plus free tools to resize and compress."
      path="/image-size-for-website"
      h1="Best Image Size for a Website"
      intro="There is no single best image size — match the file to the slot it fills, at roughly twice the display size for sharp screens, then compress. These are practical starting points, not rules Google publishes."
    >
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b bg-slate-50"><th className="p-4">Use</th><th className="p-4">Dimensions</th><th className="p-4">Target weight</th></tr></thead>
          <tbody>
            {rows.map(([a, b, c]) => (
              <tr key={a} className="border-b last:border-0"><td className="p-4 font-semibold text-slate-900">{a}</td><td className="p-4">{b}</td><td className="p-4">{c}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-8 space-y-3 text-sm leading-7 text-slate-700">
        <h2 className="text-xl font-bold text-slate-900">How to apply this</h2>
        <p>Resize with the <a className="font-semibold text-violet-700 underline" href="/image-resizer">image resizer</a>, convert photos to WebP with the <a className="font-semibold text-violet-700 underline" href="/free-webp-converter">WebP converter</a>, then check the final weight with the <a className="font-semibold text-violet-700 underline" href="/image-seo-checker">image SEO checker</a>. Set width and height attributes in your HTML so the browser reserves space and avoids layout shift.</p>
        <p>For responsive sites, serve several sizes with <code>srcset</code> so phones do not download desktop-sized files. The dimensions above are the largest version most layouts need.</p>
      </section>
    </Shell>
  );
}

export function AboutPage() {
  return (
    <Shell
      title="About IMGSEO — Free Browser Image Tools | IMGSEO"
      description="IMGSEO is a free suite of browser-based image tools — WebP converter, compressor, checker and renamer — operated alongside FreeGeoTagger and GeoMapSuite."
      path="/about"
      h1="About IMGSEO"
      intro="IMGSEO is a small suite of free image-preparation tools for people publishing on the web: convert to WebP, compress to a target size, check filenames and weight, rename files descriptively, and resize to the slot you are filling."
    >
      <section className="space-y-4 text-sm leading-7 text-slate-700">
        <p>Every tool runs in your browser using the Canvas API. Image files are not uploaded to our servers, there is no account, and downloads are created on your device. We use Google Analytics (with your consent) to see which tools get used; the <a className="font-semibold text-violet-700 underline" href="/privacy">privacy policy</a> explains exactly what is collected.</p>
        <p>IMGSEO is operated by Jamshid Khan, who also runs <a className="font-semibold text-violet-700 underline" href="https://freegeotagger.com/">FreeGeoTagger</a> (photo GPS/EXIF tools) and <a className="font-semibold text-violet-700 underline" href="https://geomapsuite.com/">GeoMapSuite</a> (map tools). Geotagging lives on FreeGeoTagger so each site stays focused; IMGSEO covers web-publishing image preparation.</p>
        <p>We try to be straight about what image optimization can do: smaller, well-named, well-described images help page speed and help search engines understand your content. No tool can guarantee rankings, and we do not publish invented statistics or reviews.</p>
        <p>Corrections and suggestions are welcome via the <a className="font-semibold text-violet-700 underline" href="/contact">contact page</a>.</p>
      </section>
    </Shell>
  );
}

export function ContactPage() {
  return (
    <Shell
      title="Contact IMGSEO | IMGSEO"
      description="Contact IMGSEO for corrections, tool suggestions and privacy questions. IMGSEO is operated alongside FreeGeoTagger by Jamshid Khan."
      path="/contact"
      h1="Contact IMGSEO"
      intro="For corrections, broken-tool reports, privacy questions or tool suggestions, email us and mention IMGSEO in the subject line."
    >
      <section className="space-y-4 text-sm leading-7 text-slate-700">
        <p>
          Email:{" "}
          <a className="font-bold text-violet-700 underline" href="mailto:contact@freegeotagger.com?subject=IMGSEO">
            contact@freegeotagger.com
          </a>{" "}
          (shared inbox for our sister site FreeGeoTagger — please put “IMGSEO” in the subject).
        </p>
        <p>Please do not email image files you consider private; describe the problem instead, including your browser and the tool you used. We read corrections about our guides carefully and fix factual errors.</p>
      </section>
    </Shell>
  );
}
