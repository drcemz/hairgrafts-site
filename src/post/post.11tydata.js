// Données communes aux articles. Un article avec "draft: true" n'est pas généré sur main
// (ni page, ni sitemap, ni flux RSS) ; il l'est sur les aperçus de branche pour relecture.
export default {
  layout: "layouts/post.njk",
  tags: [],
  eleventyComputed: {
    permalink: (d) => (d.draft && !d.env.showDrafts ? false : `/post/${d.page.fileSlug}.html`),
    eleventyExcludeFromCollections: (d) => Boolean(d.draft && !d.env.showDrafts),
  },
};
