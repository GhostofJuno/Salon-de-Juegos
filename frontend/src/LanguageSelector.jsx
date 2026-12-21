import { useTranslation } from "react-i18next";
import { availableLanguages } from "./i18n";
import { guardarIdioma } from "./preferences";

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  return (
    <label>
      {t("common.language")}:{" "}
      <select
        value={i18n.resolvedLanguage}
        onChange={(e) => guardarIdioma(e.target.value)}
      >
        {availableLanguages.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}