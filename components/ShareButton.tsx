"use client";

import { useState } from "react";
import type { Archetype } from "@/types/survey";

type Props = {
  archetype: Archetype;
  responseId?: string;
  onEvent: (eventName: "share_result" | "download_card") => void;
};

export default function ShareButton({ archetype, onEvent }: Props) {
  const [status, setStatus] = useState("");
  const [manualLink, setManualLink] = useState("");

  async function handleShare() {
    const url = `${window.location.origin}${window.location.pathname}?result=${archetype.slug}`;
    const text = archetype.shareText;

    try {
      if (navigator.share) {
        await navigator.share({ title: "Y vs Z на работе", text, url });
        setStatus("Готово, результат можно отправлять дальше.");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setStatus("Текст и ссылка скопированы.");
      } else {
        setManualLink(url);
        setStatus("Скопируйте ссылку вручную.");
      }
      onEvent("share_result");
    } catch {
      setManualLink(url);
      setStatus("Не удалось открыть шеринг. Ссылку можно скопировать вручную.");
    }
  }

  return (
    <div className="shareArea">
      <button className="secondaryButton" type="button" onClick={handleShare}>
        Поделиться результатом
      </button>
      {status ? <p className="inlineStatus">{status}</p> : null}
      {manualLink ? (
        <input className="manualLink" value={manualLink} readOnly onFocus={(event) => event.target.select()} />
      ) : null}
    </div>
  );
}
