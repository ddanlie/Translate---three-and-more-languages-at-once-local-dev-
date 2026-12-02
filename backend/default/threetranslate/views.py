from pathlib import Path

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import NotFound
from rest_framework import status
from drf_spectacular.utils import extend_schema

from .services.ai_translation.ai_translation_service import LlamacppTranslator
from .serializers import (
    AITranslateRequestSerializer,
    AITranslateGetSupportedLanguagesRequestSerializer,
)


class AITranslateView(APIView):
    permission_classes = [AllowAny]

    OP_AI_TRANSLATE = "ai_translate"
    OP_SUPPORTED_LANGUAGES = "supported_languages"
    operation = None

    ai_translator_service = LlamacppTranslator()

    @extend_schema(
        operation_id=OP_AI_TRANSLATE,
        summary="Translate text using AI",
        description="Translates text into multiple target languages.",
        request=AITranslateRequestSerializer,
        responses={
            status.HTTP_200_OK : {
                "type": "array",
                "items": {"type": "string"}
            },
        }
    ) 
    def post(self, request):
        if self.operation != self.OP_AI_TRANSLATE:
            raise NotFound("Unknown endpoint")

        serializer = AITranslateRequestSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)

        result = self.ai_translator_service.translate(
            **serializer.validated_data
        )
        return Response(result)

    @extend_schema(
        operation_id=OP_SUPPORTED_LANGUAGES,
        summary="Get supported languages",
        description="Returns available language codes and their names.",
        request=AITranslateGetSupportedLanguagesRequestSerializer,
        responses={
            status.HTTP_200_OK: {
                "type": "object",
                "additionalProperties": {"type": "string"}
            }
        }
    )
    def get(self, request):
        if self.operation != self.OP_SUPPORTED_LANGUAGES:
            raise NotFound("Unknown endpoint")

        serializer = AITranslateGetSupportedLanguagesRequestSerializer(
            data=request.query_params,
        )
        serializer.is_valid(raise_exception=True)


        return Response(
            self.ai_translator_service.get_supported_languages(
                ignore=serializer.validated_data["ignore"],
            )
        )