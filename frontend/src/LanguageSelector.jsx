import { useTranslation } from "react-i18next";
import { availableLanguages } from "./i18n";
import { guardarIdioma } from "./preferences";
import "./tema.css";

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  return (
    <div className="pg-idioma" role="group" aria-label={t("common.language")}>
      {availableLanguages.map(({ code, name }) => (
        <button
          key={code}
          type="button"
          title={name}
          aria-pressed={i18n.resolvedLanguage === code}
          onClick={() => guardarIdioma(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
