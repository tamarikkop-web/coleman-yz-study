export default function ProgressBar({ current, total }: { current: number; total: number }) {
  const percent = Math.round((current / total) * 100);

  return (
    <div className="progressWrap" aria-label={`Прогресс ${percent}%`}>
      <div className="progressMeta">
        <span>
          Блок {current} из {total}
        </span>
        <span>{percent}%</span>
      </div>
      <div className="progressTrack">
        <div className="progressFill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
