import { brand } from "@mawil/shared";
import * as WebBrowser from "expo-web-browser";
import { colors } from "./theme";

/** يفتح صفحة من موقع موئل داخل التطبيق */
export function openSite(path: string) {
  return WebBrowser.openBrowserAsync(`${brand.siteUrl}${path}`, {
    controlsColor: colors.brand,
    toolbarColor: colors.bg,
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  }).catch(() => {});
}
