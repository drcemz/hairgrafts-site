// Brouillons visibles en local (eleventy --serve) et sur les aperçus Cloudflare des branches autres que main.
const branch = process.env.CF_PAGES_BRANCH || "";
export default {
  showDrafts: process.env.ELEVENTY_RUN_MODE === "serve" || process.env.SHOW_DRAFTS === "1" || (branch !== "" && branch !== "main"),
};
