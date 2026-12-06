import { readonly, ref } from "vue";
import site from "../../data/site.json";

const badge = ref("");
export const siteViewBadge = readonly(badge);

export function setSiteView(path: string, notFound: boolean) {
  if (
    notFound ||
    location.origin !== site.origin ||
    !path.startsWith(site.base)
  ) {
    badge.value = "";
    return;
  }
  const localeIsRussian = path.startsWith(site.base + "ru/");
  const params = new URLSearchParams({
    view: "total",
    style: "flat-square",
    label: localeIsRussian ? "Просмотры сайта" : "Site views",
    color: "ff9500",
    labelColor: "242424",
    pageview: crypto.randomUUID(),
  });
  badge.value = `https://hits.sh/${new URL(site.origin).host}${site.base.slice(0, -1)}.svg?${params}`;
}
