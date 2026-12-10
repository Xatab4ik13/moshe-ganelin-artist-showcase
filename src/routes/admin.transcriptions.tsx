import { createFileRoute } from "@tanstack/react-router";

import { AdminItems } from "@/components/admin/AdminItems";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/admin/transcriptions")({
  head: () => ({
    meta: [
      { title: "Транскрипции — панель управления" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Транскрипции на сайте Moshe Ariel Ganelin." },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <AdminShell title="Транскрипции">
      <AdminItems
        kind="transcription"
        title="Транскрипции"
        intro="Раздел Ganelin's music — Transcriptions. Клик по названию на сайте открывает страницу транскрипции с описанием и видео."
        addLabel="Добавить транскрипцию"
        slugPrefix="transcription"
        titleField="title"
        fields={[
          { name: "title", label: "Название" },
          {
            name: "label",
            label: "Подпись справа в списке",
            hint: "Например, год. Если пусто — будет слово WATCH.",
            placeholder: "2024",
          },
          {
            name: "videoId",
            label: "Код видео на YouTube",
            hint: "Только код после v= в адресе ролика.",
            placeholder: "dQw4w9WgXcQ",
          },
          {
            name: "uploadDate",
            label: "Дата публикации видео",
            hint: "Необязательно. Формат ГГГГ-ММ-ДД, как на YouTube. Нужна Google для показа видео в поиске.",
            placeholder: "2024-05-17",
          },
          { name: "description", label: "Описание — EN (английский)", hint: "Необязательно.", textarea: true },
          { name: "description_es", label: "Описание — ES (испанский)", hint: "Если пусто — будет английский текст.", textarea: true },
          { name: "description_pt", label: "Описание — POR (португальский)", hint: "Если пусто — будет английский текст.", textarea: true },
        ]}
      />
    </AdminShell>
  );
}
