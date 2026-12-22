import config from '@beda.software/emr-config';

export const { baseURL, fhirpathMappingUrl, aiQuestionnaireBuilderUrl, fhirMappingLanguageUrl } =
    config;

export const legacyQuestionnaireProfileUrl = 'https://beda.software/beda-emr-questionnaire';
export const questionnaireProfileUrl =
    'https://emr-core.beda.software/StructureDefinition/fhir-emr-questionnaire';

export const legacyMappingExtensionUrl =
    'http://beda.software/fhir-extensions/questionnaire-mapper';
export const mappingExtensionUrl =
    'https://emr-core.beda.software/StructureDefinition/questionnaire-mapper';
