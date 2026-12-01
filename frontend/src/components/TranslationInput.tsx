import * as FlagIcons from "@untitledui/country-flags";
import LanguageCodeBox from "@/src/components/LanguageCodeBox";
import SelectableTextArea from "@/src/components/SelectableTextArea";
import { Volume2, Mic } from "lucide-react";
import { Bookmark } from "@untitledui/icons"
import { LanguageIdentity } from "../utils/local_storage/favourite_languages";
import { useState, useRef, useEffect } from "react";
import { twMerge } from 'tailwind-merge';

const MAX_CHARS = 5000;

const countries_region = new Intl.DisplayNames(['en'], {
    type: 'region'
});

const countries_language = new Intl.DisplayNames(['en'], {
    type: 'language'
});

// Creates a persistent speech recognition session. Returns null if the
// browser does not support the Web Speech API.
const createRecognition = (language: LanguageIdentity): any | null => {
    if (!('webkitSpeechRecognition' in window)) {
        console.error("Web Speech API is not supported in this browser.");
        return null;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = language.countryCode ? `${language.languageCode}-${language.countryCode}` : language.languageCode;
    // Show live (interim) results while the user is speaking, then commit
    // the final transcript once they pause.
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    // Keep listening across utterances so the user can speak naturally
    // without having to re-click the mic after every sentence.
    recognition.continuous = true;
    return recognition;
};

export default function TranslationInput({
    languageCode,
    countryCode,
    didYouMean,
    textClassName,
    onWordSelect,
    onTextChange,
    onVolumeClick,
    onBookmarkClick//TODO: pass LanguageIdentity higher, connect to LanguageSelection.tsx through some "waitingFavouritesState"
}: {
    languageCode: string | null;
    countryCode: string | null;
    didYouMean: string;
    textClassName: string;
    onWordSelect: (word: string) => void;
    onTextChange: (text: string) => void;
    onVolumeClick: (language: LanguageIdentity, text: string) => void;
    onBookmarkClick: (language: LanguageIdentity) => void;
}) {
    const LanguageFlag = countryCode ? FlagIcons[`Flag${countryCode.charAt(0).toUpperCase() + countryCode.slice(1).toLowerCase()}` as keyof typeof FlagIcons] : null;
    const [currentTextState, setCurrentTextState] = useState<string>("");
    const [isListening, setIsListening] = useState<boolean>(false);
    const recognitionRef = useRef<any | null>(null);

    // Stop recognition when the component unmounts or the language changes.
    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
            recognitionRef.current = null;
        };
    }, [languageCode, countryCode]);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const recognition = createRecognition({ languageCode: languageCode ?? "", countryCode: countryCode ?? "" });
        if (!recognition) {
            alert("Speech recognition is not supported in this browser.");
            return;
        };

        recognition.onresult = (event: any) => {
            // Build the full text from all results so far, including live
            // interim results while the user is still speaking.
            let transcript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            if (transcript) {
                const truncated = transcript.slice(0, MAX_CHARS);
                setCurrentTextState(truncated);
                onTextChange(truncated);
            }
        };

        recognition.onerror = (event: any) => {
            // "aborted" fires when we stop() the session ourselves; ignore it.
            if (event.error === "aborted") return;
            console.error("Speech recognition error:", event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            // Session ended (stopped by user or an error); reset the toggle.
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
    };

    return <>
        <div className="
            w-full h-full max-h-[322px]
            flex flex-col items-start rounded-[20px] overflow-hidden
            bg-white 
            border-2 
        ">
        
            {/* header */}
            <div className="w-full h-[50px] flex flex-row gap-[10px] p-[1%] items-center border-b-2 border-black/10 hover:cursor-pointer hover:bg-slate/10 transition-[background-color] duration-200">
                {/* Country flag / Language code */}
                {LanguageFlag ? (<LanguageFlag size={30} />) : (<LanguageCodeBox content={languageCode?.toUpperCase()} />)}

                {/* Language and country titles */}
                <div className="flex-1 flex-col items-start">
                    {languageCode ? <p className="text-[#1B1C30] text-ui-text font-semibold">{countries_language.of(languageCode?.toUpperCase())}</p> : "Not selected"}
                    {countryCode && <p className="text-[#71748A] text-caption font-normal">{countries_region.of(countryCode?.toUpperCase())}</p> }
                </div>

                {/* Volume icon - maybe add later
                <div className="w-fit p-[8px] flex items-center rounded-[8px] bg-slate/10 cursor-pointer select-none hover:bg-slate/20 transition-[background-color,transform] duration-200 active:scale-75"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                        e.stopPropagation()
                        onVolumeClick(translation, languageCode, countryCode)
                    }}
                >
                    <Volume2 className="w-max h-[16px] color-black fill-black"/>
                </div> */}
            </div>

            {/* body */}
            <div className="flex flex-1 w-full flex-col justify-between p-[10px] overflow-y-auto">
                {/* Input text */}
                <SelectableTextArea
                    maxLength={MAX_CHARS}
                    text={currentTextState}
                    defaultValue="Enter your text"
                    onWordSelect={onWordSelect}
                    onTextChange={(value) => {
                        const truncated = value.slice(0, MAX_CHARS);
                        setCurrentTextState(truncated)
                        onTextChange(truncated)
                    }}
                    className={twMerge("w-full overflow-y-auto border-0 focus:outline-none resize-none", currentTextState.length > 100 ? "text-caption" : textClassName)}
                />
                {/* "did you mean" hint block */}
                <div className="flex w-full justify-start items-center gap-[4px] hover:cursor-pointer truncate"
                    onClick={() => {
                        onTextChange(didYouMean)
                    }}
                >
                    {didYouMean && <>
                        <h1 className="text-caption color-gray-500 hover:underline hover:cursor-pointer">
                            Did you mean:
                            <span className="text-caption font-semibold color-saffron">
                                {didYouMean}
                            </span>
                            ?
                        </h1>
                    </>}
                </div>
            </div>
            {/* lower panel */}
            <div className="flex w-full items-center justify-between p-[10px]">
                <div className="flex flex-row items-end gap-[10px]">
                    {[
                        { icon: <Mic size={20} className={isListening ? "text-red-500" : ""} />, onClick: toggleListening },
                        { icon: <Volume2 size={20} />, onClick: () => onVolumeClick({ languageCode: languageCode ?? "", countryCode: countryCode ?? "" }, currentTextState) },
                        { icon: <Bookmark size={20} />, onClick: () => onBookmarkClick({ languageCode: languageCode ?? "", countryCode: countryCode ?? "" }) }
                    ].map(({ icon, onClick }, index) => (
                        <div
                            key={index}
                            onClick={onClick}
                            className="flex group w-fit cursor-pointer select-none hover:bg-slate/20 transition-[background-color,transform] duration-200 active:scale-75 p-[8px] rounded-[8px]"
                        >
                            {icon}
                        </div>
                    ))}
                    {/* Character counter */}
                    <div className="flex-col items-end text-caption text-slate p-[8px]">
                        <h1 className="flex">{currentTextState.length}/{MAX_CHARS}</h1>
                    </div>
                </div>

                <div className="flex w-fit gap-[10px] items-center justify-center">
                    <button className="bg-linen text-slate rounded-[10px] px-[20px] py-[8px] font-semi-bold active:scale-75  transition-[background-color,transform] duration-200"
                        onClick={() => {
                            setCurrentTextState("");
                        }}
                    >
                        Clear
                    </button>
                    <button className="bg-iris text-white rounded-[12px] px-[20px] py-[12px] font-semi-bold active:scale-75  transition-[background-color,transform] duration-200"
                        onClick={() => {
                            onTextChange(currentTextState);
                        }}
                    >
                        Translate
                    </button>
                </div>
            </div>


        </div>
    </>
}