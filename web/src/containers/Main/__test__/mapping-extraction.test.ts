import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

import { Mapping } from '@beda.software/aidbox-types';
import { isFailure, isSuccess } from '@beda.software/remote-data';
import { Bundle, QuestionnaireResponse, QuestionnaireResponseItem, FhirResource } from 'fhir/r4b';
import { extract } from 'web/src/services/extract';

const archive = gunzipSync(
    readFileSync(resolve(__dirname, '../../../../public/demo-data.ndjson.gz')),
).toString();
const mappings = archive
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line))
    .filter((resource) => resource.resourceType === 'Mapping') as Mapping[];

const stringAnswer = (linkId: string, valueString: string): QuestionnaireResponseItem => ({
    linkId,
    answer: [{ valueString }],
});
const codingAnswers = (linkId: string, codes: string[]): QuestionnaireResponseItem => ({
    linkId,
    answer: codes.map((code) => ({ valueCoding: { system: 'http://example.test', code } })),
});

const response: QuestionnaireResponse = {
    resourceType: 'QuestionnaireResponse',
    status: 'completed',
    item: [
        stringAnswer('patientId', 'synthetic'),
        stringAnswer('first-name', 'Jane'),
        stringAnswer('middle-name', 'Jo'),
        stringAnswer('last-name', 'Smith'),
        { linkId: 'date-of-birth', answer: [{ valueDate: '1980-01-01' }] },
        stringAnswer('gender', 'female'),
        {
            linkId: 'phone-group',
            item: [stringAnswer('phone-type', 'home'), stringAnswer('phone-number', '555-0101')],
        },
        {
            linkId: 'phone-group',
            item: [stringAnswer('phone-type', 'mobile'), stringAnswer('phone-number', '555-0102')],
        },
        {
            linkId: 'additional-information',
            item: [
                { linkId: 'pregnant', answer: [{ valueBoolean: true }] },
                { linkId: 'breastfeeding', answer: [{ valueBoolean: false }] },
            ],
        },
        codingAnswers('allergies', ['a', 'b']),
        codingAnswers('immunization-history', ['c', 'd']),
        codingAnswers('diet', ['e', 'f']),
    ],
};

async function execute(mapping: Mapping, questionnaireResponse = response) {
    return extract({
        mapping,
        questionnaire: { resourceType: 'Questionnaire', status: 'active' },
        questionnaireResponse,
        launchContext: { resourceType: 'Parameters' },
    });
}

async function mapped(id: string, questionnaireResponse = response): Promise<Bundle<FhirResource>> {
    const mapping = mappings.find((resource) => resource.id === id)!;
    expect(mapping.type).toBe('FHIRPath');
    const result = await execute(mapping, questionnaireResponse);
    expect(isSuccess(result)).toBe(true);
    if (!isSuccess(result)) {
        throw new Error(JSON.stringify(result));
    }
    expect(result.data.resourceType).toBe('Bundle');
    return result.data;
}

test('the development example contains the same FHIRPath mappings as the web fixtures', () => {
    const exampleMappings = gunzipSync(
        readFileSync(
            resolve(__dirname, '../../../../../examples/devzenproject/demo-data.ndjson.gz'),
        ),
    )
        .toString()
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line))
        .filter((resource) => resource.resourceType === 'Mapping');

    expect(exampleMappings).toEqual(mappings);
});

test('explicit FHIRPath mapping extracts patient demographics', async () => {
    const bundle = await mapped('demo-1');
    expect(bundle.entry).toEqual([
        {
            request: { url: '/Patient/synthetic', method: 'PATCH' },
            resource: {
                resourceType: 'Patient',
                name: [{ given: ['Jane', 'Jo'], family: 'Smith' }],
                birthDate: '1980-01-01',
                gender: 'female',
            },
        },
    ]);
});

test('repeating phone groups are mapped to telecom entries', async () => {
    const bundle = await mapped('demo-2');
    expect(bundle.entry?.[0]?.resource).toEqual({
        resourceType: 'Patient',
        telecom: [
            { use: 'home', value: '555-0101', system: 'phone' },
            { use: 'mobile', value: '555-0102', system: 'phone' },
        ],
    });
});

test('additional information inserts true and deletes false observations', async () => {
    const bundle = await mapped('additional-info-extract');
    expect(bundle.entry?.map((entry) => entry.request)).toEqual([
        { url: '/Observation?patient=synthetic&code=289908002', method: 'PUT' },
        { url: '/Observation?patient=synthetic&code=169741004', method: 'DELETE' },
    ]);
    expect(bundle.entry?.[0]?.resource).toMatchObject({
        subject: { reference: 'Patient/synthetic' },
        code: { coding: [{ code: '289908002' }] },
    });
});

test.each([
    [
        'allergy-extract',
        '/$query/clear-allergy?patient-id=synthetic&codes=',
        'a,b',
        'AllergyIntolerance',
        'code',
    ],
    [
        'immunization-extract',
        '/$query/clear-immunization?patient-id=synthetic&vaccine-codes=',
        'c,d',
        'Immunization',
        'vaccine-code',
    ],
    [
        'diet-extract',
        '/$query/clear-diet?patient-id=synthetic&oraldiets=',
        'e,f',
        'NutritionOrder',
        'oraldiet',
    ],
])(
    '%s clears omitted codes and puts selected resources',
    async (id, clearUrl, codes, resourceType, param) => {
        const bundle = await mapped(id);
        expect(bundle.entry?.map((entry) => entry.request)).toEqual([
            { url: clearUrl + '[' + codes + ']', method: 'GET' },
            ...codes.split(',').map((code) => ({
                url: `/${resourceType}?patient=synthetic&${param}=${code}`,
                method: 'PUT',
            })),
        ]);
        expect(bundle.entry?.slice(1).map((entry) => entry.resource?.resourceType)).toEqual([
            resourceType,
            resourceType,
        ]);
        const empty = await mapped(id, {
            ...response,
            item: [stringAnswer('patientId', 'synthetic')],
        });
        expect(empty.entry).toEqual([{ request: { url: clearUrl + '[]', method: 'GET' } }]);
    },
);

test.each([undefined, 'JUTE'] as const)('rejects a mapping with type %s', async (type) => {
    const result = await execute({ ...mappings[0]!, type });
    expect(isFailure(result)).toBe(true);
    expect(result).toMatchObject({
        error: { issue: [{ code: 'not-supported' }] },
    });
});
