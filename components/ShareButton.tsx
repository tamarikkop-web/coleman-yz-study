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

    try {
      if (!navigator.clipboard) throw new Error("Clipboard API is unavailable");

      await navigator.clipboard.writeText(url);
      setManualLink("");
      setStatus("Ссылка скопирована. Отправьте её в Telegram, VK или любой мессенджер.");
      onEvent("share_result");
    } catch {
      setManualLink(url);
      setStatus("Скопируйте ссылку вручную");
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
