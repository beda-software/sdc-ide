import { Mapping } from '@beda.software/aidbox-types';
import { failure } from '@beda.software/remote-data';
import { Bundle, Questionnaire, QuestionnaireResponse, Parameters, FhirResource } from 'fhir/r4b';
import _ from 'lodash';
import { service } from 'web/src/services/initialize';

import { fhirpathMappingUrl } from './initialize';

interface Props {
    mapping: Mapping;
    questionnaire: Questionnaire;
    questionnaireResponse: QuestionnaireResponse;
    launchContext: Parameters;
}

export async function extract(props: Props) {
    const { mapping, questionnaire, questionnaireResponse, launchContext } = props;

    if (mapping.type !== 'FHIRPath') {
        return failure({
            resourceType: 'OperationOutcome',
            issue: [
                {
                    severity: 'error',
                    code: 'not-supported',
                    diagnostics: 'Only explicitly typed FHIRPath mappings can be executed',
                },
            ],
        });
    }

    const params = _.chain(launchContext.parameter)
        .map((p) => [p.name, p.resource])
        .fromPairs()
        .value();

    return await service<Bundle<FhirResource>>({
        baseURL: fhirpathMappingUrl,
        url: `/parse-template`,
        method: 'POST',
        data: {
            template: mapping.body,
            context: {
                Questionnaire: questionnaire,
                QuestionnaireResponse: questionnaireResponse,
                ...params,
            },
        },
    });
}

export async function applyMapping(bundle: Bundle<FhirResource>) {
    return await service({
        method: 'POST',
        url: `/`,
        data: bundle,
    });
}
