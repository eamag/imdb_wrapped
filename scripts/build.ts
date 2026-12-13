import { cp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dir, "..");
const outdir = path.join(root, "dist");
await rm(outdir, { recursive: true, force: true });

const result = await Bun.build({
  entrypoints: [path.join(root, "index.html")],
  outdir,
  minify: true,
  target: "browser",
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

// Keep the explanation and export guide readable before the browser bundle runs.
// Only the bundled demo is used here. The browser mounts the live app on top.
const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { Landing } = await import("../src/components/Landing");
const html = Bun.file(path.join(outdir, "index.html"));
const page = await html.text();
const landing = renderToStaticMarkup(createElement(Landing, {
  onDemo() {}, onFile() {}, busy: false, error: "",
  postersAvailable: /<meta\s+name=["']tmdb-api-key["']\s+content=["'][^"']+["']/i.test(page),
}));
const rootTag = '<div id="root"></div>';
if (!page.includes(rootTag)) throw new Error("Missing application root in built HTML");
await Bun.write(html, page.replace(rootTag, () => '<div id="root">' + landing + '</div>'));

// Stable, unversioned assets (e.g. /og-image.png) alongside hashed bundles.
const publicDir = path.join(root, "public");
if (existsSync(publicDir)) {
  await cp(publicDir, outdir, { recursive: true });
}

for (const output of result.outputs) {
  console.log(
    ` ${path.relative(root, output.path)}  ${(output.size / 1024).toFixed(1)} KB`,
  );
}

// Optional take-home version. Keep it out of dist so the public build stays
// cacheable and the normal deployment serves a single canonical page.
if (process.argv.includes("--offline")) {
  const inline = new Map<string, string>();
  const tmdbLogo = Bun.file(path.join(publicDir, "tmdb.svg"));
  inline.set("./tmdb.svg", "data:image/svg+xml;base64," + Buffer.from(await tmdbLogo.arrayBuffer()).toString("base64"));
  for (const asset of result.outputs) {
    if (asset.path.endsWith(".svg")) {
      inline.set("./" + path.basename(asset.path), "data:image/svg+xml;base64," + Buffer.from(await asset.arrayBuffer()).toString("base64"));
    }
  }
  let document = await html.text();
  for (const asset of result.outputs) {
    if (asset.path.endsWith(".css")) {
      const css = await asset.text();
      document = document.replace(/<link [^>]*rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>");
    } else if (asset.path.endsWith(".js")) {
      const js = (await asset.text()).replace(/<\/script/gi, "<\\/script");
      document = document.replace(/<script [^>]*src="[^"]+\.js"[^>]*><\/script>/, () => '<script type="module">' + js + "</script>");
    }
  }
  for (const [ref, url] of inline) document = document.replaceAll(ref, url);
  await Bun.write(path.join(root, "imdb-wrapped.html"), document);
  console.log("Offline copy written to imdb-wrapped.html");
}
