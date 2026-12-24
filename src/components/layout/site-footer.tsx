import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-tint">
      <div className="page-width py-10">
        <p className="text-xl font-bold tracking-tighter text-primary-deep">
          {siteConfig.name}
        </p>
        <p className="mt-2 max-w-md text-base text-muted">
          {siteConfig.description}
        </p>
      </div>
    </footer>
  );
}
