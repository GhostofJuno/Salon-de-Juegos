export function mensajeError(t, error) {
  if (!error) {
    return "";
  }

  const apiCode = error.response?.data?.error;
  if (apiCode) {
    return t(`errors.api.${apiCode}`, { defaultValue: t("errors.generic") });
  }

  const code = error.code?.replace("auth/", "");
  if (code) {
    return t(`errors.${code}`, { defaultValue: t("errors.generic") });
  }

  return t("errors.generic");
}