export const NEWS_BASE_URL = (
  process.env.NEXT_PUBLIC_NEWS_BASE_URL || "https://jateng.news"
).replace(/\/+$/, "");

export const newsLangPrefix = (lang?: string) =>
  lang && lang !== "id" ? `/${lang}` : "";

export const newsUrl = (path = "", lang?: string) =>
  `${NEWS_BASE_URL}${newsLangPrefix(lang)}${path}`;

export const newsHref = (
  item: { id: number | string; slug?: string | null },
  lang?: string
) => newsUrl(`/show/${item.slug || item.id}`, lang);

export const newsHomeHref = (lang?: string) => newsUrl("", lang);

export const newsCategoryHref = (id: number | string, lang?: string) =>
  newsUrl(`/${id}`, lang);

export const newsSearchHref = (query: string, lang?: string) =>
  newsUrl(`/search?search=${encodeURIComponent(query)}`, lang);

export const newsLatestHref = (lang?: string) => newsUrl("/beritaterbaru", lang);
