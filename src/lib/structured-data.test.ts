import { expect, it } from "vitest";
import { profile, siteUrl } from "@/data/profile";
import { structuredData, toScriptJson } from "./structured-data";

it("names the person and links their other profiles", () => {
  const page = structuredData["@graph"].find((node) => node["@type"] === "ProfilePage");
  expect(page?.mainEntity).toMatchObject({
    "@type": "Person",
    name: profile.name,
    alternateName: profile.shortName,
    url: `${siteUrl}/`,
    sameAs: [profile.links.github, profile.links.linkedin],
  });
});

it("can't close its script tag early, and still reads as the same data", () => {
  const data = { text: "</script><b>" };
  expect(toScriptJson(data)).not.toContain("<");
  expect(JSON.parse(toScriptJson(data))).toEqual(data);
});
