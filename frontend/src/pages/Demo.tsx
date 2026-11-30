import { useEffect, useState } from "react";
import {
  service_translate_aiTranslate_async_getSupportedLanguages,
  service_translate_aiTranslate_async_translateTextToManylanguages,
} from "@/src/services/translate";

import { LanguageIdentity } from "@/src/utils/local_storage/favourite_languages";

import { isSameLanguage } from "@/src/utils/local_storage/favourite_languages";
import {
  getUsedLanguages,
  setUsedLanguages,
} from "@/src/utils/local_storage/used_languages";

import TranslationInput from "@/src/components/TranslationInput";

// export default function Home() {
//   const [languages, setLanguages] = useState<Record<string, string>>({});
//   const [text, setText] = useState("Hello, how are you?");
//   const [sourceLanguage, setSourceLanguage] = useState("en");
//   const [targetLanguages, setTargetLanguages] = useState<Array<string>>(["de", "fr", "es"]);
//   const [result, setResult] = useState<Array<string> | null>(null);
//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     service_translate_aiTranslate_async_getSupportedLanguages()
//       .then(setLanguages)
//       .catch((e) => setError(String(e)));
//   }, []);

//   const toggleTarget = (code: string) => {
//     setTargetLanguages((prev) =>
//       prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
//     );
//   };

//   const translate = async () => {
//     setLoading(true);
//     setError(null);
//     setResult(null);
//     try {
//       const translated = await service_translate_aiTranslate_async_translateTextToManylanguages(
//         text,
//         sourceLanguage,
//         targetLanguages
//       );
//       setResult(translated);
//     } catch (e) {
//       setError(String(e));
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="mx-auto max-w-2xl p-6 text-left">
//       <h1 className="mb-4 text-heading font-bold">Translate test</h1>

//       <label className="mb-1 block text-caption text-slate">Text</label>
//       <textarea
//         className="mb-4 w-full rounded border border-slate/30 p-2"
//         rows={4}
//         value={text}
//         onChange={(e) => setText(e.target.value)}
//       />

//       <label className="mb-1 block text-caption text-slate">Source language</label>
//       <select
//         className="mb-4 w-full rounded border border-slate/30 p-2"
//         value={sourceLanguage}
//         onChange={(e) => setSourceLanguage(e.target.value)}
//       >
//         {Object.entries(languages).map(([code, name]) => (
//           <option key={code} value={code}>
//             {code} — {name}
//           </option>
//         ))}
//       </select>

//       <label className="mb-1 block text-caption text-slate">
//         Target languages ({targetLanguages.length} selected)
//       </label>
//       <div className="mb-4 max-h-48 overflow-auto rounded border border-slate/30 p-2">
//         {Object.entries(languages).map(([code, name]) => (
//           <label key={code} className="mr-3 inline-flex items-center gap-1 text-caption">
//             <input
//               type="checkbox"
//               checked={targetLanguages.includes(code)}
//               onChange={() => toggleTarget(code)}
//             />
//             {code} — {name}
//           </label>
//         ))}
//       </div>

//       <button
//         className="rounded bg-iris px-4 py-2 text-white disabled:opacity-50"
//         onClick={translate}
//         disabled={loading || !text || targetLanguages.length === 0}
//       >
//         {loading ? "Translating..." : "Translate"}
//       </button>

//       {error && <p className="mt-4 text-caption text-red-600">{error}</p>}

//       {result && (
//         <ul className="mt-4 space-y-2">
//           {result.map((translated, i) => (
//             <li key={i} className="rounded bg-linen p-2">
//               <span className="text-caption text-slate">{targetLanguages[i]}: </span>
//               {translated}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }
import TranslationsRow from "@/src/components/translation_row/TranslationsRow";
import LanguageSelection from "@/src/components/language_selection/LanguageSelection";
import SelectableTextArea from "@/src/components/SelectableTextArea";
import QuickActivitiesPanel from "@/src/components/QuickActivitiesPanel";

// import {  } from "@untitledui/icons"

export default function Demo() {

  const [mainLanguageState, setMainLanguageState] = useState<LanguageIdentity | undefined>(getUsedLanguages()[0]);
  const [subLanguagesState, setSubLanguagesState] = useState<LanguageIdentity[]>(getUsedLanguages().slice(1));
  const [selectorIsOpenState, setSelectorIsOpenState] = useState<boolean>(false);
  const [selectorIntentionState, setSelectorIntentionState] = useState<"main" | "sub" | null>(null);

  useEffect(() => {
      // Keep the per-user "used languages" list in sync with the current selection,
      // with the main language always at index 0. Always write so order changes
      // (e.g. exchanging main/sub) persist too.
    const current = mainLanguageState
      ? [mainLanguageState, ...subLanguagesState]
      : subLanguagesState;

      setUsedLanguages(current);
  }, [mainLanguageState, subLanguagesState]);



  const supportedLanguagesList: LanguageIdentity[] = [
    { languageCode: "es", countryCode: "es" },
    { languageCode: "fr", countryCode: "fr" },
    { languageCode: "de", countryCode: "de" },
    { languageCode: "it", countryCode: "it" },
    { languageCode: "pt", countryCode: "pt" },
    { languageCode: "ja", countryCode: "jp" },
    { languageCode: "zh", countryCode: "cn" },
    { languageCode: "ko", countryCode: "" },
    { languageCode: "ru", countryCode: "ru" },
    { languageCode: "ar", countryCode: "sa" },
    { languageCode: "hi", countryCode: "in" },
    { languageCode: "bn", countryCode: "bd" },
    { languageCode: "pa", countryCode: "pk" },
    { languageCode: "ur", countryCode: "pk" },
    { languageCode: "fa", countryCode: "ir" },
    { languageCode: "tr", countryCode: "" },
    { languageCode: "vi", countryCode: "vn" },
    { languageCode: "th", countryCode: "th" },
    { languageCode: "id", countryCode: "id" },
    { languageCode: "ms", countryCode: "my" },
    { languageCode: "tl", countryCode: "ph" },
    { languageCode: "sw", countryCode: "ke" },
    { languageCode: "am", countryCode: "et" },
    { languageCode: "ha", countryCode: "ng" },
  ];

  const selectedLanguagesMask = supportedLanguagesList.map((lang) =>
    subLanguagesState.some((l) => isSameLanguage(l, lang))
  );

  return <>
    <TranslationInput
      languageCode={mainLanguageState?.languageCode || null}
      countryCode={mainLanguageState?.countryCode || null}
      didYouMean=""
      onWordSelect={(word) => {
        console.log("Selected word:", word);
      }}
      onTextChange={(text) => {
        console.log("Text changed:", text);
      }}
      onVolumeClick={(language, text) => {
        console.log("Volume clicked for", language, "with text:", text);
      }}
      onBookmarkClick={(language) => {
        console.log("Bookmark clicked for", language);
      }}
      textClassName="text-body"
    />
    <TranslationsRow
      textClassName="text-body"
      translations={[
        {
          languageCode: "es",
          countryCode: "es",
          translation: "Serendipia: la suerte de encontrar algo valioso sin buscarlo.",
          tags: ["sustantivo", "C1", "neutro"]
        },
        {
          languageCode: "fr",
          countryCode: "fr",
          translation: "Sérendipité : la chance de trouver quelque chose de précieux sans le chercher.",
          tags: ["nom", "C1", "neutre"]
        },
        {
          languageCode: "de",
          countryCode: "de",
          translation: "Serendipität: das Glück, etwas Wertvolles zu finden, ohne danach zu suchen.",
          tags: ["Substantiv", "C1", "neutral"]
        },
        {
          languageCode: "de",
          countryCode: "de",
          translation: "Serendipität: das Glück, etwas Wertvolles zu finden, ohne danach zu suchen.",
          tags: ["Substantiv", "C1", "neutral"]
        },
      ]}
    />
    <TranslationsRow
      textClassName="text-ui-text"
      translations={[
        {
          languageCode: "es",
          countryCode: "es",
          translation: "Serendipia: la suerte de encontrar algo valioso sin buscarlo.",
          tags: ["sustantivo", "C1", "neutro"]
        },
        {
          languageCode: "fr",
          countryCode: "",
          translation: "Sérendipité : la chance de trouver quelque chose de précieux sans le chercher.",
          tags: ["nom", "C1", "neutre"]
        },
      ]}
    />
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

    {selectorIsOpenState &&
      <LanguageSelection
                supportedLanguagesList={supportedLanguagesList}
                selectedLanguagesMask={selectedLanguagesMask}
          onSelect={(languageCode: LanguageIdentity) => {
            if (selectorIntentionState === "main") {
              setMainLanguageState(languageCode);
              setSelectorIsOpenState(false);
            } else if (selectorIntentionState === "sub") {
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
    }

    <SelectableTextArea
      fontSize="36px"
      text="This is a sample text with some words that can be selected."
      onWordSelect={(word) => {
        console.log("Selected word:", word);
      }}
    />
  </>
}