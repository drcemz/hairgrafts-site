import { feedPlugin } from "@11ty/eleventy-plugin-rss";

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
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("niceDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
  );

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/post/*.md").sort((a, b) => b.date - a.date)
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
