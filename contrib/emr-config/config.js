function getConfig(key, defaultValue) {
    const value = window[key];
    return value === '{{' + key + '}}' || value == null ? defaultValue : value;
}

export default {
    clientId: 'sdc-ide',

    wearablesAccessConsentCodingSystem: 'https://fhir.emr.beda.software/CodeSystem/consent-subject',

    tier: 'develop',
    sdcIdeUrl: 'http://localhost:3001',
    sdcBackendUrl: null,

    webSentryDSN: null,
    mobileSentryDSN: null,

    jitsiMeetServer: 'localhost:8443',

    wearablesDataStreamService: 'http://localhost:8082/api/v1',
    metriportIdentifierSystem: 'https://api.sandbox.metriport.com',
    aiAssistantServiceUrl: 'http://localhost:3002/',
    baseURL: getConfig('BASE_URL', 'http://localhost:8080'),
    fhirpathMappingUrl: getConfig('FHIRPATH_MAPPING_URL', 'http://localhost:8091'),
    aiQuestionnaireBuilderUrl: getConfig('AI_BUILDER_URL', 'http://localhost:3002'),
    fhirMappingLanguageUrl:
        getConfig('FHIR_MAPPING_LANGUAGE_URL', 'http://localhost:8084/matchboxv3/fhir') || null,
    showDemoCredentials: getConfig('SHOW_DEMO_CREDENTIALS', 'true') !== 'false',
    defaultQuestionnaireId: getConfig('DEFAULT_QUESTIONNAIRE_ID', 'demo-1') || null,
};
