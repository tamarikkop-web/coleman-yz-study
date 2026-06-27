type Props = {
  className?: string;
  surface?: "light" | "dark";
};

export default function BrandLogo({ className = "", surface = "light" }: Props) {
  return (
    <span className={`brandLogo brandLogo_${surface} ${className}`.trim()}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="brandLogoImage" src="/brand/logo-coleman.svg" alt="Coleman Group" />
    </span>
  );
}
