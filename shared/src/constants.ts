function getConfig(key: string, defaultValue: string) {
    const value = (window as any)[key];
    if (value === '{{' + key + '}}' || value === null || value === undefined) {
        return defaultValue;
    }
    return value;
}

export const baseURL = getConfig('BASE_URL', 'http://localhost:8080');
export const aiQuestionnaireBuilderUrl = getConfig('AI_BUILDER_URL', 'http://localhost:3002');
export const fhirMappingLanguageUrl = getConfig(
    'FHIR_MAPPING_LANGUAGE_URL',
    'http://localhost:8084/matchboxv3/fhir',
);
export const fhirpathMappingUrl = getConfig('FHIRPATH_MAPPING_URL', 'http://localhost:8091');
export const showDemoCredentials = getConfig('SHOW_DEMO_CREDENTIALS', 'true') !== 'false';
export const defaultQuestionnaireId = getConfig('DEFAULT_QUESTIONNAIRE_ID', 'demo-1') || null;

export const legacyQuestionnaireProfileUrl = 'https://beda.software/beda-emr-questionnaire';
export const questionnaireProfileUrl =
    'https://emr-core.beda.software/StructureDefinition/fhir-emr-questionnaire';

export const legacyMappingExtensionUrl =
    'http://beda.software/fhir-extensions/questionnaire-mapper';
export const mappingExtensionUrl =
    'https://emr-core.beda.software/StructureDefinition/questionnaire-mapper';
