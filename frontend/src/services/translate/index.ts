import { 
    ApiResponse,
    postData, 
    getData, 
    // patchData, 
    // putData, 
    // deleteData,
    // uploadFile
} from "@/src/utils/api/axios_api_utils.ts";



//Template:
//service_<serviceGroup>_<specificBehavior>_<sync/async>_<additionalInfo>

export interface TranslateTextToManyLanguagesBody {
    text: string;
    sourceLanguageCode: string;
    targetLanguagesCodes: Array<string>;
}

export const service_translate_aiTranslate_async_translateTextToManylanguages = async (body: TranslateTextToManyLanguagesBody): Promise<ApiResponse> => {
    const requestBody = {
        text: body.text,
        source_language: body.sourceLanguageCode,
        target_languages: body.targetLanguagesCodes
    };
    return postData<Array<string>>(
        '/api/translate/ai_translate',
        requestBody
    );
};

export const service_translate_aiTranslate_async_getSupportedLanguages = async ({ignore="region and script"}: {ignore?: string} = {}): Promise<ApiResponse> => {
    return getData<Record<string, string>>(
        '/api/translate/ai_translate/supported_languages',
        { params: { ignore } }
    );
};