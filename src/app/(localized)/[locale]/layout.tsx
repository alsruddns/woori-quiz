import { siteMetadata } from "@/lib/site-metadata";
import { notFound } from "next/navigation";
import { isPublishedLocale, openLocales } from "@/lib/i18n";
import "../../globals.css";
import "../../navigation.css";
import "../../discovery.css";

export const metadata = siteMetadata;
export const generateStaticParams = () => openLocales.map((locale) => ({ locale }));

export default async function LocaleRootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isPublishedLocale(locale)) notFound();
  const language = locale;
  return <html lang={language}><body>{children}</body></html>;
}
