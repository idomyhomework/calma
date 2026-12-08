import { useTranslation } from "react-i18next";
import type { Tab } from "../components/BottomNav";

export function PlaceholderScreen({ tab }: { tab: Tab }) {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-xl px-4 py-6">
      <h1 className="font-serif text-2xl">{t(`nav.${tab}`)}</h1>
      <p className="mt-4 font-serif text-muted">{t("placeholder.soon")}</p>
    </section>
  );
}
