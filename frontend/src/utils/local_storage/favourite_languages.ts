import { getUserInfo } from "./user";

export type LanguageIdentity = {
  languageCode: string;
  countryCode: string | null | undefined;
};

export type FavouriteLanguage = LanguageIdentity & {
  /** ISO date the language was favourited. Empty for entries saved before dates were tracked. */
  addedAt: string;
};



const getFavouriteLanguagesKey = (): string => {
  const user_id = getUserInfo()?.user_id;
  return user_id ? `favourite_languages_of_${user_id}` : "favourite_languages";
};

export const isSameLanguage = (a: LanguageIdentity | undefined, b: LanguageIdentity | undefined): boolean =>
  !!a && !!b && a.languageCode === b.languageCode && a.countryCode === b.countryCode;

export const getFavouriteLanguages = (): FavouriteLanguage[] => {
  const key = getFavouriteLanguagesKey();

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is LanguageIdentity & { addedAt?: unknown } =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as LanguageIdentity).languageCode === "string" &&
          typeof (item as LanguageIdentity).countryCode === "string"
      )
      .map((item) => ({
        languageCode: item.languageCode,
        countryCode: item.countryCode,
        addedAt: typeof item.addedAt === "string" ? item.addedAt : "",
      }));
  } catch {
    return [];
  }
};

const setFavouriteLanguages = (favourites: FavouriteLanguage[]): void => {
  const key = getFavouriteLanguagesKey();

  try {
    localStorage.setItem(key, JSON.stringify(favourites));
  } catch {
    // Storage full or unavailable - callers still get the updated list.
  }
};

export const addFavouriteLanguage = (
  languageCode: string,
  countryCode: string
): FavouriteLanguage[] => {
  const favourites = getFavouriteLanguages();

  if (!languageCode) return favourites;

  const alreadySaved = favourites.some((item) =>
    isSameLanguage(item, { languageCode, countryCode })
  );
  if (alreadySaved) return favourites;

  const updated = [
    ...favourites,
    { languageCode, countryCode, addedAt: new Date().toISOString() },
  ];
  setFavouriteLanguages(updated);
  return updated;
};

export const removeFavouriteLanguage = (
  languageCode: string,
  countryCode: string
): FavouriteLanguage[] => {
  const updated = getFavouriteLanguages().filter(
    (item) => !isSameLanguage(item, { languageCode, countryCode })
  );
  setFavouriteLanguages(updated);
  return updated;
};

export const isFavouriteLanguage = (
  languageCode: string,
  countryCode: string
): boolean =>
  getFavouriteLanguages().some((item) =>
    isSameLanguage(item, { languageCode, countryCode })
  );


