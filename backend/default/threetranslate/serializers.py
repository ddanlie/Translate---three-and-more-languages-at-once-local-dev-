from typing import Any, cast

from rest_framework import routers, serializers, viewsets
from rest_framework import serializers
from django.conf import settings
from threetranslate.services.ai_translation.ai_translation_service import LlamacppTranslator

# Example rest serializer
# class UserSerializer(serializers.HyperlinkedModelSerializer):
#     class Meta:
#         model = User
#         fields = ["url", "username", "email", "is_staff"]


# Compute the accepted language codes once and reuse them in every field.
LANGUAGE_CHOICES = [x.lower() for x in LlamacppTranslator().get_supported_languages().keys()]


class AITranslateRequestSerializer(serializers.Serializer):
    text = serializers.CharField(
        min_length=1,
        max_length=settings.MAX_AI_TRANSLATION_TEXT_LENGTH,
        trim_whitespace=True,
    )
    source_language_code = serializers.ChoiceField(choices=LANGUAGE_CHOICES)
    target_languages_codes = serializers.ListField(
        child=serializers.ChoiceField(choices=LANGUAGE_CHOICES),
        allow_empty=False,
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

class AITranslateGetSupportedLanguagesRequestSerializer(serializers.Serializer):
    ignore = serializers.ChoiceField(
        choices=["region", "script", "region and script"],
        default="region and script",
    )