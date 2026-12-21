import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const modules = import.meta.glob("./locales/*.json", { eager: true });
const resources = {};

for (const path in modules) {
  const code = path.match(/\/([^/]+)\.json$/)[1];
  resources[code] = { translation: modules[path].default };
}

export const availableLanguages = Object.entries(resources).map(
  ([code, r]) => ({ code, name: r.translation.meta.name })
);

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "es",
    supportedLngs: Object.keys(resources),
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "lang",
      caches: ["localStorage"],
    },
  });

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});

export default i18n;