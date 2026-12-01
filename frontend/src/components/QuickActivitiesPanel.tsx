import { ScanEye } from "lucide-react"
import { DotsVertical, ChevronDown, ArrowNarrowRight, XClose, Plus } from "@untitledui/icons"
import * as FlagIcons from "@untitledui/country-flags";
import { LanguageIdentity } from "@/src/utils/local_storage/favourite_languages"

import LanguageCodeBox from "@/src/components/LanguageCodeBox"; 

const countries_language = new Intl.DisplayNames(['en'], {
    type: 'language'
});

const resolveFlag = (countryCode: string | null | undefined) =>
    countryCode
        ? FlagIcons[`Flag${countryCode.charAt(0).toUpperCase() + countryCode.slice(1).toLowerCase()}` as keyof typeof FlagIcons]
        : null;

const scanTextActivity = (): void => {
    console.log("Scan text activity triggered");
};

export default function QuickActivitiesPanel({
    mainLanguage,
    subLanguages,
    selectorIsOpen,
    onSelectMainLanguage,
    onLanguageAdd,
    onRemoveSubLanguage,
    onExchangeLanguageTo,
}: {
    mainLanguage: LanguageIdentity | undefined;
    subLanguages: LanguageIdentity[];
    selectorIsOpen: boolean;
    onSelectMainLanguage: () => void;
    onLanguageAdd: () => void;
    onRemoveSubLanguage: (language: LanguageIdentity) => void;
    onExchangeLanguageTo: (language: LanguageIdentity) => void;
}) {

    const chevroneDownRotation = selectorIsOpen ? 180 : 0;

    return (
    <>
    <div className="flex w-full flex-row justify-between items-center p-[10px] min-h-[100px] bg-linen">
        <div className="flex flex-row gap-[10px] items-center">
            {/* Main language */}
            <div className="flex items-center justify-around gap-[10px] bg-white p-[8px] rounded-[12px] hover:cursor-pointer transition-[width] duration-700 [interpolate-size:allow-keywords]"
                style={{ border: "2px solid transparent" }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = "black")} onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
                onClick={() => {
                    onSelectMainLanguage();
                }}
            >
                <div className="flex items-center w-full gap-[8px] hover:cursor-pointer">
                    {(() => {
                        const LanguageFlag = resolveFlag(mainLanguage?.countryCode);
                        return LanguageFlag ? (
                            <LanguageFlag size={30} />
                        ) : (
                            <LanguageCodeBox content={mainLanguage?.languageCode || "?"} className="text-white bg-black"/>
                        );
                    })()}
                    <div className="flex intems-center">
                        <h1 className="text-black text-ui-text flex-1 truncate">{mainLanguage?.languageCode ? countries_language.of(mainLanguage.languageCode) : "Select language"}</h1>
                    </div>
                </div>
                <div className="flex" style={{ transform: `rotate(${chevroneDownRotation}deg)` }}>
                    <ChevronDown size={24} className="color-black"/>
                </div>
            </div>
            <div className="flex items-center">
                <ArrowNarrowRight size={24} color="#00000080"/>
            </div>
            {/* Sub languages */}
            <div className="flex items-center gap-[8px]">
                {subLanguages.map((language) => (
                    <div
                        key={`${language.languageCode}-${language.countryCode || ""}`}
                        className="flex items-center gap-[4px] bg-linen border-2 p-[5px] rounded-[12px] w-[120px] hover:cursor-pointer hover:bg-white/70"
                        onClick={() => {
                            onExchangeLanguageTo(language);
                        }}
                    >
                        {(() => {
                            const LanguageFlag = resolveFlag(language.countryCode);
                            return LanguageFlag ? (
                                <LanguageFlag size={20} />
                            ) : (
                                <LanguageCodeBox content={language.languageCode} />
                            );
                        })()}
                        <span className="text-black text-caption flex-1 truncate">
                            {countries_language.of(language.languageCode)}
                        </span>
                        <button
                            className="flex items-center hover:cursor-pointer shrink-0"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemoveSubLanguage(language)
                            }}
                            aria-label={`Remove ${language.languageCode}`}
                        >
                            <XClose size={16} color="#71748A" />
                        </button>
                    </div>
                ))}
                <button
                    className="flex items-center gap-[4px] bg-iris/30 p-[8px] rounded-[20px] hover:cursor-pointer hover:bg-iris/50 transition-[background-color] duration-200"
                    onClick={onLanguageAdd}
                >
                    <span className="text-iris text-caption"><Plus size={16}/></span>
                </button>
            </div>
        </div>
        
        <div className="flex flex-row gap-[10px]">
            <div className="flex items-center gap-[10px] rounded-[12px] bg-white p-[8px] hover:cursor-pointer" style={{ border: "2px solid transparent" }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = "black")} onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}>
                <ScanEye size={24} className="color-black" />
                <button className="flex items-center"
                
                    onClick={scanTextActivity}
                > 
                    <h1 className="text-black text-ui-text">Scan text</h1>
                </button>
            </div>
            <button className="flex items-center gap-[10px] rounded-[12px] bg-white p-[8px] hover:cursor-pointer" style={{ border: "2px solid transparent" }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = "black")} onMouseLeave={(e) => (e.currentTarget.style.borderColor = "transparent")}
                
                onClick={() => {
                    console.log("More options clicked");
                }}  
            >
                <DotsVertical size={24} className="color-black" />
            </button>
        </div>
    </div>
    </>
    );
}