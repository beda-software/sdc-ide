import type { Messages } from '@lingui/core';
import type { Locale as AntdLocale } from 'antd/es/locale';

export interface LocaleData {
    label: string;
    messages: Messages;
    antdLocale: AntdLocale;
}

export type LocalesConfig = Record<string, LocaleData>;

declare const config: {
    clientId: string;
    authTokenPath?: string;
    authClientRedirectURL?: string;

    wearablesAccessConsentCodingSystem: string;

    tier: string;
    baseURL: string;
    fhirpathMappingUrl: string;
    aiQuestionnaireBuilderUrl: string;
    fhirMappingLanguageUrl: string | null;
    showDemoCredentials: boolean;
    defaultQuestionnaireId: string | null;
    fhirBaseURL?: string;
    sdcIdeUrl: string;

    sdcBackendUrl: string | null;
    webSentryDSN: string | null;
    mobileSentryDSN: string | null;
    jitsiMeetServer: string | null;
    wearablesDataStreamService: string | null;
    metriportIdentifierSystem: string;
    aiAssistantServiceUrl: string | null;
    inactiveMapping?: Record<string, {
        searchField: string;
        statusField: string;
        value: any;
    }>;
    localesConfig?: LocalesConfig;
    defaultLocale?: string;
};

export default config;
