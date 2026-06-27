const items = ["коммуникация", "руководители", "карьера", "правила", "AI", "триггеры ухода"];

export default function MarqueeStrip() {
  return (
    <div className="marquee" aria-label="Темы исследования">
      <div className="marqueeTrack">
        {[...items, ...items].map((item, index) => (
          <span key={`${item}-${index}`}>{item}</span>
        ))}
      </div>
    </div>
  );
}
