// Données structurées (JSON-LD) : un seul bloc @graph par page.
// Entités communes (site, cabinet, médecin, hôpital) + entités propres à la page
// (fil d'Ariane, FAQ, acte médical, offre, article). Rien n'est inventé : tout vient
// de site.json ou du front matter de la page ; les champs vides sont omis.

const clean = (o) => {
  if (Array.isArray(o)) {
    const a = o.map(clean).filter((v) => v !== undefined);
    return a.length ? a : undefined;
  }
  if (o && typeof o === "object") {
    const r = {};
    for (const [k, v] of Object.entries(o)) {
      const c = clean(v);
      if (c !== undefined && c !== "") r[k] = c;
    }
    return Object.keys(r).length ? r : undefined;
  }
  return o === null ? undefined : o;
};
const strip = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const isTodo = (s) => /\[TO CONFIRM/i.test(String(s || ""));

export function jsonldGraph(d, cleanUrl) {
  const site = d.site;
  const seo = site.seo || {};
  const base = site.url;
  const url = base + cleanUrl(d.page.url);
  const ids = {
    website: base + "/#website",
    practice: base + "/#practice",
    doctor: base + "/#dr-cem-zeybek",
    hospital: base + "/#hospital",
    fue: base + "/fue-hair-transplant#procedure",
  };
  const address = {
    "@type": "PostalAddress",
    streetAddress: seo.streetAddress,
    addressLocality: seo.addressLocality,
    addressRegion: seo.addressRegion,
    postalCode: seo.postalCode,
    addressCountry: seo.addressCountry,
  };

  const graph = [
    {
      "@type": "WebSite",
      "@id": ids.website,
      url: base + "/",
      name: "Hair Transplant - FUE - Turkey",
      alternateName: "Hairgrafts.co.uk",
      inLanguage: "en-GB",
      publisher: { "@id": ids.practice },
    },
    {
      "@type": ["MedicalClinic", "Physician"],
      "@id": ids.practice,
      name: "Dr Cem Zeybek - Hair Transplant Surgery",
      url: base + "/",
      image: base + "/images/dr-cem-zeybek.jpg",
      telephone: site.phoneTr,
      address,
      medicalSpecialty: "PlasticSurgery",
      isAcceptingNewPatients: true,
      availableService: { "@id": ids.fue },
      hospitalAffiliation: { "@id": ids.hospital },
      founder: { "@id": ids.doctor },
      employee: { "@id": ids.doctor },
      areaServed: ["GB", "TR"],
      sameAs: seo.sameAs,
    },
    {
      "@type": "Person",
      "@id": ids.doctor,
      name: "Dr Cem Zeybek",
      honorificPrefix: "Dr",
      jobTitle: "Plastic, Reconstructive and Aesthetic Surgeon",
      url: base + "/who-we-are",
      image: base + "/images/dr-cem-zeybek.jpg",
      worksFor: { "@id": ids.practice },
      alumniOf: (seo.alumniOf || []).map((n) => ({ "@type": "CollegeOrUniversity", name: n })),
      memberOf: (seo.memberships || []).filter((m) => !isTodo(m)).map((n) => ({ "@type": "MedicalOrganization", name: n })),
      knowsAbout: ["Hair transplantation", "Follicular unit extraction (FUE)", "Hairline restoration", "Androgenetic alopecia", "Platelet-rich plasma (PRP)"],
      hasCredential:
        seo.healthTourismLicence && !isTodo(seo.healthTourismLicence)
          ? {
              "@type": "EducationalOccupationalCredential",
              credentialCategory: "Health tourism authorisation",
              identifier: seo.healthTourismLicence,
              recognizedBy: { "@type": "GovernmentOrganization", name: "Republic of Türkiye Ministry of Health" },
            }
          : undefined,
      sameAs: seo.personSameAs,
    },
    {
      "@type": "Hospital",
      "@id": ids.hospital,
      name: site.hospital,
      address,
      isAccreditedBy: (seo.hospitalAccreditations || []).map((n) => ({ "@type": "Organization", name: n })),
    },
  ];

  // Page
  const isPost = d.ogType === "article";
  const pageName = strip(d.h1 || d.title);
  const pageNode = {
    "@type": !isPost && (d.medical || d.kicker === "Hair Info") ? "MedicalWebPage" : "WebPage",
    "@id": url + "#webpage",
    url,
    name: strip(d.title),
    description: d.description,
    inLanguage: "en-GB",
    isPartOf: { "@id": ids.website },
    about: d.procedure ? { "@id": ids.fue } : undefined,
    lastReviewed: d.reviewed ? new Date(d.reviewed).toISOString().slice(0, 10) : undefined,
    reviewedBy: d.reviewed ? { "@id": ids.doctor } : undefined,
  };
  graph.push(pageNode);

  // Fil d'Ariane (pas sur l'accueil)
  if (!["/index.html", "/", "/404.html"].includes(d.page.url)) {
    const crumbs = [{ name: "Home", item: base + "/" }];
    if (isPost) crumbs.push({ name: "Blog", item: base + "/blog" });
    else if (d.kicker === "Hair Info") crumbs.push({ name: "Hair Info", item: base + "/hair-info" });
    crumbs.push({ name: pageName, item: url });
    pageNode.breadcrumb = { "@id": url + "#breadcrumb" };
    graph.push({
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumb",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
    });
  }

  // Acte médical (page FUE)
  if (d.procedure) {
    graph.push({
      "@type": "MedicalProcedure",
      "@id": ids.fue,
      name: "FUE hair transplant (follicular unit extraction)",
      alternateName: ["FUE", "Follicular Unit Extraction", "Hair implants"],
      procedureType: "https://schema.org/SurgicalProcedure",
      bodyLocation: "Scalp",
      description: d.procedure.description,
      howPerformed: d.procedure.howPerformed,
      preparation: d.procedure.preparation,
      followup: d.procedure.followup,
      url: base + "/fue-hair-transplant",
    });
  }

  // Offre chiffrée (page Cost)
  if (d.offer) {
    if (!d.procedure)
      graph.push({ "@type": "MedicalProcedure", "@id": ids.fue, name: "FUE hair transplant (follicular unit extraction)", url: base + "/fue-hair-transplant" });
    graph.push({
      "@type": "Offer",
      "@id": url + "#offer",
      name: d.offer.name,
      description: d.offer.description,
      price: String(seo.priceGBP),
      priceCurrency: "GBP",
      url,
      itemOffered: { "@id": ids.fue },
      offeredBy: { "@id": ids.practice },
      areaServed: "GB",
    });
  }

  // FAQ visible sur la page (les questions encore à confirmer ne sont pas publiées)
  const faq = (d.faq || []).filter((f) => !isTodo(f.q) && !isTodo(f.a));
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": url + "#faq",
      isPartOf: { "@id": url + "#webpage" },
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: strip(f.q),
        acceptedAnswer: { "@type": "Answer", text: strip(f.a) },
      })),
    });
  }

  // Article de blog
  if (isPost) {
    graph.push({
      "@type": "BlogPosting",
      "@id": url + "#article",
      headline: strip(d.title),
      description: d.description || d.ogDescription,
      inLanguage: "en-GB",
      author: { "@id": ids.doctor },
      publisher: { "@id": ids.practice },
      datePublished: new Date(d.page.date).toISOString(),
      dateModified: new Date(d.updated || d.page.date).toISOString(),
      image: d.image ? base + d.image : undefined,
      mainEntityOfPage: { "@id": url + "#webpage" },
      citation: (d.references || []).map((r) => r.url),
    });
  }

  return JSON.stringify(clean({ "@context": "https://schema.org", "@graph": graph })).replace(/</g, "\\u003c");
}
