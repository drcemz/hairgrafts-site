// Vérifie que chaque URL Wix existe avec le même title, meta description, H1 et canonical.
import fs from "node:fs";
const expected = JSON.parse(fs.readFileSync(new URL("./wix-seo.json", import.meta.url)));
// Phase 2 : changements de title/meta voulus (les H1 et les URL restent ceux de Wix).
const hybrid = new URL("./seo-hybride.json", import.meta.url);
if (fs.existsSync(hybrid)) {
  for (const [path, o] of Object.entries(JSON.parse(fs.readFileSync(hybrid)))) {
    if (path.startsWith("_")) continue;
    if (o.h1) throw new Error("Le H1 de " + path + " ne doit pas changer");
    Object.assign(expected[path], o);
  }
}
let fail = 0;
const dec = (s) => s.replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&gt;/g,">").replace(/&lt;/g,"<").replace(/\s+/g," ").trim();
for (const [path, e] of Object.entries(expected)) {
  const file = "_site" + (path === "/" ? "/index.html" : path + ".html");
  if (e.redirect) {
    const r = fs.readFileSync("_site/_redirects", "utf8");
    const ok = new RegExp("^" + path.replace(/[/.]/g, "\\$&") + "\\s+" + e.redirect.replace(/[/.]/g, "\\$&") + "\\s+301", "m").test(r);
    console.log((ok ? "OK  " : "FAIL") + " " + path + " → 301 " + e.redirect); if (!ok) fail++; continue;
  }
  if (!fs.existsSync(file)) { console.log("FAIL " + path + " : fichier manquant"); fail++; continue; }
  const h = fs.readFileSync(file, "utf8");
  const got = {
    title: dec((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ""),
    desc: dec((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ""),
    h1: dec(((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]+>/g, "")),
    canon: (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1],
    h1count: (h.match(/<h1[\s>]/g) || []).length,
  };
  const errs = [];
  for (const k of ["title", "desc", "h1"]) if (got[k] !== e[k].replace(/\s+/g," ").trim()) errs.push(`${k}: "${got[k]}" ≠ "${e[k]}"`);
  if (got.canon !== "https://www.hairgrafts.co.uk" + (path === "/" ? "/" : path) && !(path==="/" && got.canon==="https://www.hairgrafts.co.uk/")) errs.push("canonical " + got.canon);
  if (got.h1count !== 1) errs.push(got.h1count + " H1");
  console.log((errs.length ? "FAIL" : "OK  ") + " " + path + (errs.length ? "\n     " + errs.join("\n     ") : ""));
  fail += errs.length ? 1 : 0;
}
process.exit(fail ? 1 : 0);
