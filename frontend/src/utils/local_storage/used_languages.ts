
import { 
    LanguageIdentity,
    isSameLanguage 
} from "./favourite_languages";

import {
    getUserInfo
} from "./user";

const getUsedLanguagesKey = (): string => {
  const user_id = getUserInfo()?.user_id;
  return user_id ? `used_languages_of_${user_id}` : "used_languages";
};

export const getUsedLanguages = (): LanguageIdentity[] => {
  const key = getUsedLanguagesKey();

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is LanguageIdentity =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as LanguageIdentity).languageCode === "string" &&
        typeof (item as LanguageIdentity).countryCode === "string"
    );
  } catch {
    return [];
  }
};

export const setUsedLanguages = (languages: LanguageIdentity[]): void => {
  const key = getUsedLanguagesKey();

  try {
    localStorage.setItem(key, JSON.stringify(languages));
  } catch {
    // Storage full or unavailable - callers still get the updated list.
  }
};

export const addUsedLanguage = (language: LanguageIdentity): LanguageIdentity[] => {
  const languages = getUsedLanguages();

  if (!language?.languageCode) return languages;

  const alreadySaved = languages.some((item) => isSameLanguage(item, language));
  if (alreadySaved) return languages;

  const updated = [...languages, language];
  setUsedLanguages(updated);
  return updated;
};

export const removeUsedLanguage = (language: LanguageIdentity): LanguageIdentity[] => {
  const updated = getUsedLanguages().filter((item) => !isSameLanguage(item, language));
  setUsedLanguages(updated);
  return updated;
};

export const removeAllUsedLanguages = (): void => {
  const key = getUsedLanguagesKey();

  try {
    localStorage.removeItem(key);
  } catch {
    // Storage unavailable.
  }
}; 