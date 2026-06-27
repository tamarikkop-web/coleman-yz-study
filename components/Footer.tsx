import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="brand">
        <BrandLogo className="footerLogo" surface="dark" />
      </div>
      <p>
        Исследование проводится{" "}
        <a href="https://www.coleman.ru/" target="_blank" rel="noopener noreferrer">
          <strong>Coleman Group</strong>
        </a>
        . Ответы анализируются в обобщённом виде. Итоги будут опубликованы на сайте{" "}
        <a href="https://www.coleman.ru/" target="_blank" rel="noopener noreferrer">
          coleman.ru
        </a>
        .
      </p>
    </footer>
  );
}
