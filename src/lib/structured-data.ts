import { profile, siteUrl } from "@/data/profile";

/** Tells search engines that this site is about one person, and which other profiles are the same person. */
export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: profile.name,
      alternateName: profile.shortName,
      inLanguage: "en",
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#page`,
      url: `${siteUrl}/`,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: profile.name,
        alternateName: profile.shortName,
        url: `${siteUrl}/`,
        image: `${siteUrl}/profile.jpeg`,
        jobTitle: "Software Engineer",
        description: profile.intro,
        sameAs: Object.values(profile.links),
      },
    },
  ],
};

/** JSON for a script tag: an escaped "<" can't close the tag early. */
export const toScriptJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
