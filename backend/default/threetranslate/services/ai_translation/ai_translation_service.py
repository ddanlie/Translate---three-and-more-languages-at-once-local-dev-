

from abc import ABC, abstractmethod
import asyncio
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from pathlib import Path

import requests
from langcodes import Language

from threetranslate.services.ai_translation.supported_languages import SUPPORTED_LANGUAGES


class Translator(ABC):
    """Abstract base class for translation backends."""

    @abstractmethod
    def translate(self, text: str, source_language_code: str, target_languages_codes: list[str]) -> list[str]:
        """Translate ``text`` from ``source_language`` into ``target_languages``."""
        raise NotImplementedError

    async def atranslate(self, text: str, source_language: str, target_languages: list[str]) -> list[str]:
        """Async adapter for callers running on an event loop (e.g. ASGI views).

        Backends only implement the sync ``translate``; this offloads it to a worker
        thread so a blocking HTTP call never stalls the event loop.
        """
        return await asyncio.to_thread(self.translate, text, source_language, target_languages)

class LlamacppTranslator(Translator):
    """Translator implementation using Llama.cpp backend."""
    SERVER = "http://127.0.0.1:8080/v1/chat/completions"
    DEFAULT_MODEL = "Hy-MT3-1.8B-Q8_0.gguf"#"Hy-MT3-7B-Q4_K_M.gguf"#"translategemma-4b-it.Q8_0.gguf"#"translategemma-12b-it.i1-Q4_K_M.gguf"
    # One request per target language runs concurrently; extra languages queue up.
    MAX_WORKERS = 5
    _executor = ThreadPoolExecutor(max_workers=MAX_WORKERS, thread_name_prefix="llamacpp-translate")

    CHAT_TEMPLATE = Path(__file__).with_name("chat_template.jinja")

    def get_supported_languages(self, ignore: str = "script") -> dict[str, str]:
        """Return the supported language codes mapped to their display names.

        ``ignore`` controls which variants are filtered out of the result.
        Variant subtags (e.g. ``be-tarask``, ``el-polyton``) are always dropped:
        - ``"region"``: keep only the naked language code per language (drop
          region, script and script+region variants).
        - ``"script"``: drop script and script+region variants, keep naked and
          region codes.
        - ``"region and script"``: keep only naked language codes.
        """
        def keep(code: str) -> bool:
            lang = Language.get(code)
            # Variant subtags (e.g. be-tarask, el-polyton) are always dropped.
            if lang.variants:
                return False
            if ignore == "script":
                # Drop script and script+region variants; keep naked and region.
                return lang.script is None
            # ignore == "region" or "region and script": keep only naked codes.
            return lang.region is None and lang.script is None

        return {code: name for code, name in SUPPORTED_LANGUAGES.items() if keep(code)}

    def __init__(self, model_name=None, max_tokens=4096, enable_thinking=False):
        self.model_name = model_name or LlamacppTranslator.DEFAULT_MODEL
        self.max_tokens = max_tokens
        # TranslateGemma's chat template has no reasoning/thinking section, so this is a
        # no-op for it; it is forwarded for thinking-capable models served by llama.cpp.
        self.enable_thinking = enable_thinking

    def _translate_one(self, text: str, source_language_displayname: str, target_language_displayname: str) -> str:
        payload = {
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": text
                        }
                    ]
                }
            ],
            "temperature": 0,
            "max_tokens": self.max_tokens,
            # llama.cpp's OpenAI layer drops unknown content-part keys, so the language names
            # are passed as template kwargs; chat_template.jinja reads them from there.
            "chat_template_kwargs": {
                "enable_thinking": self.enable_thinking,
                "source_language": source_language_displayname,
                "target_language": target_language_displayname,
            },
            "stream": False
        }

        response = requests.post(
            LlamacppTranslator.SERVER,
            json=payload,
            timeout=120
        )

        response.raise_for_status()

        return response.json()["choices"][0]["message"]["content"].strip()

    def translate(self, text: str, source_language_code: str, target_languages_codes: list[str]) -> list[str]:
        # Map codes to display names; an empty source means auto-detect and is passed
        # through as-is so the template omits the "from <source>" clause.
        source_name = SUPPORTED_LANGUAGES.get(source_language_code.lower(), source_language_code)
        target_names = [SUPPORTED_LANGUAGES.get(code.lower(), code.lower()) for code in target_languages_codes]
        # map() keeps the results in the same order as target_languages.
        return list(
            LlamacppTranslator._executor.map(
                partial(self._translate_one, text, source_name), target_names
            )
        )

class MicrosoftCloudTranslator(Translator):
    """Translator implementation using Microsoft cloud API backend."""

    def translate(self, text: str, source_language_code: str, target_languages_codes: list[str]) -> list[str]:
        # Implement the translation logic using Microsoft cloud API here
        raise NotImplementedError("MicrosoftCloudTranslator is not implemented yet.")

class GoogleCloudTranslator(Translator):
    """Translator implementation using Google cloud API backend."""

    def translate(self, text: str, source_language_code: str, target_languages_codes: list[str]) -> list[str]:
        # Implement the translation logic using Google cloud API here
        raise NotImplementedError("GoogleCloudTranslator is not implemented yet.")

class AmazonCloudTranslator(Translator):
    """Translator implementation using Amazon cloud API backend."""

    def translate(self, text: str, source_language_code: str, target_languages_codes: list[str]) -> list[str]:
        # Implement the translation logic using Amazon cloud API here
        raise NotImplementedError("AmazonCloudTranslator is not implemented yet.")