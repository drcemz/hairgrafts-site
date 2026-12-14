import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import { jsonldGraph } from "./lib/jsonld.js";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/images": "images" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/_redirects": "_redirects" });
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });

  // URL publique : Cloudflare Pages sert "page.html" à l'adresse "/page" (sans slash final, comme Wix).
  eleventyConfig.addFilter("cleanUrl", (url) =>
    (url || "/").replace(/index\.html$/, "").replace(/\.html$/, "")
  );
  eleventyConfig.addFilter("head", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("niceDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  );

  const cleanUrl = (url) => (url || "/").replace(/index\.html$/, "").replace(/\.html$/, "");
  // JSON-LD de la page (voir lib/jsonld.js)
  eleventyConfig.addFilter("jsonld", function () {
    return jsonldGraph(this.ctx, cleanUrl);
  });

  // Brouillons d'articles (draft: true) : visibles sur les aperçus de branche, jamais publiés sur main.
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/post/*.md").filter((p) => p.data.permalink !== false).sort((a, b) => b.date - a.date)
  );

  eleventyConfig.addPlugin(feedPlugin, {
    type: "rss",
    outputPath: "/blog-feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: "en",
      title: "Blog | Hairgrafts.co.uk - Hair Transplant in Turkey",
      subtitle: "Hair Transplant Blog - Turkey - Dr Cem Zeybek",
      base: "https://www.hairgrafts.co.uk/",
      author: { name: "Dr Cem Zeybek" },
    },
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
