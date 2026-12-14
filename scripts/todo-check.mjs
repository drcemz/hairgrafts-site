// Liste les marqueurs « [TO CONFIRM … » restant dans les sources (pages, articles, données).
// Ils ne sont jamais publiés sur main (FAQ masquée, article en brouillon), mais doivent être levés avant publication.
import fs from "node:fs";
import path from "node:path";
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let n = 0;
for (const f of walk("src").filter((f) => /\.(md|njk|json)$/.test(f))) {
  fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
    for (const m of l.matchAll(/\[TO CONFIRM[^\]]*\]/g)) { console.log(`${f}:${i + 1}  ${m[0]}`); n++; }
  });
}
console.log(n + " point(s) à confirmer par Dr Zeybek");
