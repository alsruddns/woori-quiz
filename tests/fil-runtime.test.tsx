import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import LocaleRootLayout from "../src/app/(localized)/[locale]/layout";
import { generateMetadata as quizMetadata } from "../src/app/(localized)/[locale]/quiz/[slug]/page";
import { generateMetadata as listMetadata } from "../src/app/(localized)/[locale]/quiz/page";
import { isLocale, isPublishedLocale, openLocales } from "../src/lib/i18n";
import { GET } from "../src/app/sitemap.xml/route";

vi.mock("next/navigation", () => ({
  notFound: () => { throw new Error("route closed"); },
  useRouter: () => ({ push: vi.fn() }),
}));

const locale = "fil";

describe(`closed ${locale} publication`, () => {
  it("keeps the locale catalog while excluding the route from public languages", async () => {
    expect(isLocale(locale)).toBe(true);
    expect(isPublishedLocale(locale)).toBe(false);
    expect(openLocales).not.toContain(locale);
    const [detail, list] = await Promise.all([
      quizMetadata({ params: Promise.resolve({ locale, slug: "general-knowledge" }) }),
      listMetadata({ params: Promise.resolve({ locale }) }),
    ]);
    expect(typeof detail.robots === "object" && detail.robots !== null ? detail.robots.index : undefined).toBe(false);
    expect(list).toEqual({});
    const detailLanguages = (detail.alternates?.languages ?? {}) as Record<string, string>;
    expect(detailLanguages[locale]).toBeUndefined();
    const listLanguages = (list.alternates?.languages ?? {}) as Record<string, string>;
    expect(listLanguages[locale]).toBeUndefined();
    const xml = await (await GET()).text();
    expect(xml).not.toContain(`https://www.woori.today/${locale}/quiz`);
  });

  it("returns not found for direct locale route access", async () => {
    await expect(LocaleRootLayout({
      params: Promise.resolve({ locale }),
      children: createElement("main"),
    })).rejects.toThrow("route closed");
  });
});
