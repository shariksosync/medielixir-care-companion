import { createFileRoute } from "@tanstack/react-router";
import { MedielixirApp } from "@/components/medielixir/MedielixirApp.jsx";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Medielixir | Patient Care & Safety" },
      { name: "description", content: "A patient and care-team companion for health plans, medical camps, medicines, and safety support in Mumbai." },
      { property: "og:title", content: "Medielixir | Patient Care & Safety" },
      { property: "og:description", content: "A patient and care-team companion for health plans, medical camps, medicines, and safety support in Mumbai." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MedielixirApp,
});
