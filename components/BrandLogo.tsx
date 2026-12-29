import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: number;
  className?: string;
}

export default function BrandLogo({
  href = "/",
  size = 32,
  className = "",
}: BrandLogoProps) {
  const logoHeight = `${size}px`;
  const content = (
    <span className={`d-inline-flex align-items-center flex-shrink-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/kaskos-horizontal.svg"
        alt="KasKos"
        className="kk-logo-img kk-logo-light"
        style={{ height: logoHeight, width: "auto" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/kaskos-horizontal-mode-gelap.svg"
        alt="KasKos"
        className="kk-logo-img kk-logo-dark"
        style={{ height: logoHeight, width: "auto" }}
      />
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="text-decoration-none d-inline-flex align-items-center">
      {content}
    </Link>
  );
}
