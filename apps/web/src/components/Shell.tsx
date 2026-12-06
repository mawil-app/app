import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/** الإطار المشترك للصفحات: الهيدر والمحتوى والفوتر */
export default function Shell({ children, width = "max-w-5xl" }: { children: React.ReactNode; width?: string }) {
  return (
    <>
      <SiteHeader />
      <main className={`mx-auto w-full flex-1 px-5 py-10 ${width}`}>{children}</main>
      <SiteFooter />
    </>
  );
}
