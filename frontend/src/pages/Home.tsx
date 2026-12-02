import { useEffect, useState } from "react";
import {
  service_translate_aiTranslate_async_getSupportedLanguages,
} from "@/src/services/translate";
import { use_service_translate_aiTranslate_async_translateTextToManylanguages } from "@/src/services/queries";
import * as useQueryConfigPatterns from "@/src/utils/api/use_query_config_patterns.ts";

import { LanguageIdentity } from "@/src/utils/local_storage/favourite_languages";

import { isSameLanguage } from "@/src/utils/local_storage/favourite_languages";
import {
  getUsedLanguages,
  setUsedLanguages,
} from "@/src/utils/local_storage/used_languages";

import TranslationInput from "@/src/components/TranslationInput";
import TranslationsRow from "@/src/components/translation_row/TranslationsRow";
import LanguageSelection from "@/src/components/language_selection/LanguageSelection";
import SelectableTextArea from "@/src/components/SelectableTextArea";
import QuickActivitiesPanel from "@/src/components/QuickActivitiesPanel";


// const supportedLanguagesList: LanguageIdentity[] = [
//     { languageCode: "es", countryCode: "es" },
//     { languageCode: "fr", countryCode: "fr" },
//     { languageCode: "de", countryCode: "de" },
//     { languageCode: "it", countryCode: "it" },
//     { languageCode: "pt", countryCode: "pt" },
//     { languageCode: "ja", countryCode: "jp" },
//     { languageCode: "zh", countryCode: "cn" },
//     { languageCode: "ko", countryCode: "" },
//     { languageCode: "ru", countryCode: "ru" },
//     { languageCode: "ar", countryCode: "sa" },
//     { languageCode: "hi", countryCode: "in" },
//     { languageCode: "bn", countryCode: "bd" },
//     { languageCode: "pa", countryCode: "pk" },
//     { languageCode: "ur", countryCode: "pk" },
//     { languageCode: "fa", countryCode: "ir" },
//     { languageCode: "tr", countryCode: "" },
//     { languageCode: "vi", countryCode: "vn" },
//     { languageCode: "th", countryCode: "th" },
//     { languageCode: "id", countryCode: "id" },
//     { languageCode: "ms", countryCode: "my" },
//     { languageCode: "tl", countryCode: "ph" },
//     { languageCode: "sw", countryCode: "ke" },
//     { languageCode: "am", countryCode: "et" },
//     { languageCode: "ha", countryCode: "ng" },
//   ];


export default function Home() {

    const [supportedLanguagesState, setSupportedLanguagesState] = useState<LanguageIdentity[]>([]);
    const [mainLanguageState, setMainLanguageState] = useState<LanguageIdentity | undefined>(getUsedLanguages()[0]);
    const [subLanguagesState, setSubLanguagesState] = useState<LanguageIdentity[]>(getUsedLanguages().slice(1));
    const [selectorIsOpenState, setSelectorIsOpenState] = useState<boolean>(false);
    const [selectorIntentionState, setSelectorIntentionState] = useState<"main" | "sub" | null>(null);
    const selectedLanguagesMask = supportedLanguagesState.map((lang) =>
      subLanguagesState.some((l) => isSameLanguage(l, lang))
    );
    const [translationRequestState, setTranslationRequestState] = useState<{ translation_request: string; status: string }>({translation_request: "", status: ""});//status: "" / "loading" / 

    useEffect(() => {
      const fetchSupportedLanguages = async () => {
        try {
          const response = await service_translate_aiTranslate_async_getSupportedLanguages({ ignore: "region and script" });
          const data = response.data as Record<string, unknown>;
          console.log(`Supported languages: ${Object.keys(data).length}`, response);
          setSupportedLanguagesState(
            Object.entries(data).map(([code]) => {
              const locale = new Intl.Locale(code);
              return { languageCode: locale.language, countryCode: locale.maximize().region?.toLowerCase() ?? null };
            })
          );
        } catch (error) {
          console.error("Error fetching supported languages:", error);
        }
      };
      fetchSupportedLanguages();
    }, []);


    useEffect(() => {
      // Keep the per-user "used languages" list in sync with the current selection,
      // with the main language always at index 0. Always write so order changes
      // (e.g. exchanging main/sub) persist too.
      const current = mainLanguageState
        ? [mainLanguageState, ...subLanguagesState]
        : subLanguagesState;

        setUsedLanguages(current);
    }, [mainLanguageState, subLanguagesState]);

    const { data: translationResponse, error: translationError } = use_service_translate_aiTranslate_async_translateTextToManylanguages({
      phrase_querykey: translationRequestState.translation_request,
      body: {
        text: translationRequestState.translation_request,
        sourceLanguageCode: mainLanguageState?.languageCode || "",
        targetLanguagesCodes: subLanguagesState.map((l) => l.languageCode)
      },
      config: {
        ...useQueryConfigPatterns.onMount_mummy_cache1day_notry,
        enabled: translationRequestState.translation_request.trim() !== "",
      }
    });

    // Map a slice of sub-languages to their translation strings.
    // The response data is an array of strings ordered by subLanguagesState.
    const translationsFor = (languages: LanguageIdentity[]): string[] => {
      if (translationError) {
        return languages.map(() => "ERROR");
      }
      const data = translationResponse?.data as Array<string> | undefined;
      if (!data) {
        return languages.map(() => "");
      }
      return languages.map((language) => {
        const index = subLanguagesState.findIndex((l) => isSameLanguage(l, language));
        return index >= 0 && index < data.length ? data[index] : "";
      });
    };
    
    return <>
        <div className="flex flex-col justify-start gap-[20px] p-[20px] ">
            <QuickActivitiesPanel 
                  mainLanguage={mainLanguageState}
                  subLanguages={subLanguagesState}
                  selectorIsOpen={selectorIsOpenState}
                  onRemoveSubLanguage={(language) => {
                    setSubLanguagesState((prev) => prev.filter((l) => !isSameLanguage(l, language)));
                  }}
                  onSelectMainLanguage={() => {
                    if(selectorIsOpenState && selectorIntentionState === "main") {
                      setSelectorIsOpenState(false);
                      setSelectorIntentionState(null);
                    } else {
                      setSelectorIsOpenState(true); 
                      setSelectorIntentionState("main"); 
                    }
                  }}
                  onLanguageAdd={() => {
                    if(selectorIsOpenState && selectorIntentionState === "sub") {
                      setSelectorIsOpenState(false);
                      setSelectorIntentionState(null);
                    } else {
                      setSelectorIsOpenState(true); 
                      setSelectorIntentionState("sub"); 
                    }
                  }}
                  onExchangeLanguageTo={(language) => {
                    const tmp = mainLanguageState;
                    setMainLanguageState(language);
                    setSubLanguagesState((prev) => {
                      // The clicked language is now the main language, so drop it from subs.
                      const withoutClicked = prev.filter((l) => !isSameLanguage(l, language));
                      // Bring the old main back as a sub only if it isn't already present.
                      if (tmp && !withoutClicked.some((l) => isSameLanguage(l, tmp))) {
                        return [...withoutClicked, tmp];
                      }
                      return withoutClicked;
                    });
                  }}
            />

            <div className="flex flex-row gap-[32px] min-h-[100vh]">
                {/* Left panel */}
                <div className="flex w-full flex-col items-stretch justify-start gap-[20px] max-w-[1800px]"> 
                    
                    {/* TranslationInput + first TranslationsRow share space equally, capped at 700px on small screens */}
                    <div className="flex flex-col gap-[20px] max-sm:max-h-[700px]">
                      <div className="flex">
                          {(!selectorIsOpenState) ? (
                          <TranslationInput
                              languageCode={mainLanguageState?.languageCode || null}
                              countryCode={mainLanguageState?.countryCode || null}
                              didYouMean=""
                              onWordSelect={(word) => {
                                  console.log("Selected word:", word);
                              }}
                              onTextChange={(text) => {setTranslationRequestState(text);}}
                              onVolumeClick={(language, text) => {
                                  console.log("Volume clicked for", language, "with text:", text);
                              }}
                              onBookmarkClick={(language) => {
                                  console.log("Bookmark clicked for", language);
                              }}
                              textClassName="text-body"
                          />) : (
                          <LanguageSelection
                              supportedLanguagesList={supportedLanguagesState}
                              selectedLanguagesMask={selectedLanguagesMask}
                              onSelect={(languageCode: LanguageIdentity) => {
                                if (selectorIntentionState === "main") {
                                  const oldMain = mainLanguageState;
                                  setMainLanguageState(languageCode);
                                  setSubLanguagesState((prev) => {
                                    // If the chosen main language is already a sub-language, exchange:
                                    // drop it from subs and bring the old main back as a sub.
                                    const withoutChosen = prev.filter((l) => !isSameLanguage(l, languageCode));
                                    if (withoutChosen.length === prev.length) {
                                      // Chosen language wasn't in subs — nothing to exchange.
                                      return prev;
                                    }
                                    if (oldMain && !withoutChosen.some((l) => isSameLanguage(l, oldMain))) {
                                      return [...withoutChosen, oldMain];
                                    }
                                    return withoutChosen;
                                  });
                                  setSelectorIsOpenState(false);
                                } else if (selectorIntentionState === "sub") {
                                  // If the chosen language is already the main language, swap
                                  // it with the first sub-language element: the first sub becomes
                                  // the new main, and the chosen language joins the sub-languages.
                                  if (mainLanguageState && isSameLanguage(mainLanguageState, languageCode)) {
                                    const firstSub = subLanguagesState[0];
                                    if (firstSub) {
                                      setMainLanguageState(firstSub);
                                      setSubLanguagesState([
                                        languageCode,
                                        ...subLanguagesState.slice(1),
                                      ]);
                                    }
                                    return;
                                  }
                                  const alreadySelected = subLanguagesState.some((l) =>
                                    isSameLanguage(l, languageCode)
                                  );
                                  if (!alreadySelected && subLanguagesState.length >= 5) {
                                    alert("You can only select up to 5 sub-languages.");
                                    return;
                                  }
                                  setSubLanguagesState((prev) =>
                                    alreadySelected
                                    ? prev.filter((l) => !isSameLanguage(l, languageCode))
                                    : [...prev, languageCode]
                                  );
                                }
                              }}
                              onClose={() => {
                                setSelectorIsOpenState(false);
                              }}
                            />
                            )}
                        </div>

                        {subLanguagesState.length > 0 && (
                            <div className="flex">
                                <TranslationsRow
                                    textClassName="text-body"
                                    translations={subLanguagesState.slice(0, 2).map((language, i) => ({
                                        languageCode: language.languageCode,
                                        countryCode: language.countryCode,
                                        translation: translationsFor(subLanguagesState.slice(0, 2))[i],
                                        tags: [],
                                    }))}
                                />
                            </div>
                        )}
                    </div>

                    {/* Remaining translation rows: max 2 languages per row */}
                    <div className="flex flex-col gap-[20px]">
                        {Array.from({ length: Math.max(0, Math.ceil(subLanguagesState.length / 2) - 1) }, (_, rowIndex) => {
                            const rowLanguages = subLanguagesState.slice((rowIndex + 1) * 2, (rowIndex + 1) * 2 + 2);
                            const rowTranslations = translationsFor(rowLanguages);
                            return (
                                <TranslationsRow
                                    key={rowIndex}
                                    textClassName="text-body"
                                    translations={rowLanguages.map((language, i) => ({
                                        languageCode: language.languageCode,
                                        countryCode: language.countryCode,
                                        translation: rowTranslations[i],
                                        tags: [],
                                    }))}
                                />
                            );
                        })}
                    </div>
                </div>

                {/* Right panel */}
                {!selectorIsOpenState && (
                <div className="flex w-full justify-around">

                    <div className="flex justify-around w-[420px]">
                            HI
                    </div>

                </div>
              )}
            </div>
        </div>
    </>
}