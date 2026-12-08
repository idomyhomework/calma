import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ru from "./locales/ru.json";
import en from "./locales/en.json";
import es from "./locales/es.json";

const SUPPORTED_LANGUAGES = ["ru", "en", "es"] as const;
type Language = (typeof SUPPORTED_LANGUAGES)[number];

function isSupported(code: string): code is Language {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(code);
}

function deviceLanguage(): Language {
  const code = navigator.language.slice(0, 2);
  return isSupported(code) ? code : "en";
}

void i18n.use(initReactI18next).init({
  resources: {
    ru: { translation: ru },
    en: { translation: en },
    es: { translation: es },
  },
  lng: deviceLanguage(),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

document.documentElement.lang = i18n.language;

export default i18n;
