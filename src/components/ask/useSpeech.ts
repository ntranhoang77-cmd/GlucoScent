"use client";

import { useCallback, useEffect, useState } from "react";

/** Văn bản để đọc thành tiếng: bỏ dấu định dạng, chia theo câu (đoạn dài dễ bị trình duyệt ngắt giữa chừng). */
export function toSpeech(text: string): string[] {
  const plain = text
    .replace(/\*\*/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, "").trim())
    .filter(Boolean)
    .map((line) => (/[.!?:;…]$/.test(line) ? line : `${line}.`))
    .join(" ");
  // Chỉ ngắt ở dấu câu có khoảng trắng theo sau, để "6.2%" và "80.000đ" không bị đọc rời.
  return (plain.match(/\S.*?(?:[.!?…]+(?=\s|$)|$)/g) ?? []).map((s) => s.replace(/\s+/g, " ").trim());
}

/** Chỉ dùng giọng có sẵn trong máy, để nội dung không bị gửi cho dịch vụ đọc bên ngoài. */
const isVietnamese = (voice: SpeechSynthesisVoice) => voice.localService && /^vi\b/i.test(voice.lang.replace("_", "-"));

/** Đọc câu trả lời bằng giọng tiếng Việt có sẵn trong máy. Máy không có giọng tiếng Việt thì ẩn nút. */
export function useSpeech() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);

  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return;
    const find = () => setVoice(speech.getVoices().find(isVietnamese) ?? null);
    find();
    speech.addEventListener?.("voiceschanged", find);
    return () => {
      speech.removeEventListener?.("voiceschanged", find);
      speech.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(null);
  }, []);

  const toggle = useCallback(
    (id: string, text: string) => {
      const speech = window.speechSynthesis;
      if (!speech || !voice) return;
      speech.cancel();
      if (speaking === id) return setSpeaking(null);
      const parts = toSpeech(text);
      parts.forEach((part, i) => {
        const line = new SpeechSynthesisUtterance(part);
        line.voice = voice;
        line.lang = voice.lang;
        const done = () => setSpeaking((now) => (now === id ? null : now));
        line.onerror = done;
        if (i === parts.length - 1) line.onend = done;
        speech.speak(line);
      });
      setSpeaking(parts.length ? id : null);
    },
    [speaking, voice],
  );

  return { canSpeak: voice !== null, speaking, toggle, stop };
}
