import BrandLogo from "@/components/BrandLogo";

export default function Header() {
  return (
    <header className="siteHeader">
      <a className="brand" href="https://coleman.ru/" target="_blank" rel="noreferrer">
        <BrandLogo />
      </a>
      <nav className="headerNav" aria-label="Навигация">
        <a href="#research">Что исследуем</a>
        <a href="#survey">Опрос</a>
        <a href="https://coleman.ru/" target="_blank" rel="noreferrer">
          Coleman.ru
        </a>
      </nav>
    </header>
  );
}
