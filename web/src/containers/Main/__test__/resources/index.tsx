import { Patient } from 'fhir/r4b';
import {
    newQuestionnaireFHIR,
    newQuestionnaireFHIRItem,
    questionnaireFHIR,
} from 'web/src/containers/Main/__test__/resources/questionnaireFHIRExpected';

import mappingDemo1Fixture from './Mapping/demo-1.json';

const patient: Patient = {
    name: [
        {
            given: ['Jane', 'Jr.'],
            family: 'Smith',
        },
    ],
    gender: 'female',
    telecom: [
        {
            use: 'Mobile',
            value: '+123456789d',
            system: 'phone',
        },
        {
            use: 'Mobile',
            value: '+198765432',
            system: 'phone',
        },
    ],
    birthDate: '1980-01-01',
    id: 'patient-1',
    resourceType: 'Patient',
};

const questionnaire = {
    id: 'demo-1',
    resourceType: 'Questionnaire',
    status: 'active',
    mapping: [
        {
            id: 'demo-1',
            resourceType: 'Mapping',
        },
    ],
    launchContext: [
        {
            name: 'LaunchPatient',
            type: 'Patient',
            description: 'The patient that is to be used to pre-populate the form',
        },
    ],
    item: [
        {
            text: 'First Name',
            type: 'string',
            linkId: 'first-name',
            initialExpression: {
                language: 'text/fhirpath',
                expression: '%LaunchPatient.name.given.first()',
            },
        },
        {
            text: 'Middle Name',
            type: 'string',
            linkId: 'middle-name',
            initialExpression: {
                language: 'text/fhirpath',
                expression: '%LaunchPatient.name.given[1]',
            },
        },
        {
            text: 'Last Name',
            type: 'string',
            linkId: 'last-name',
            initialExpression: {
                language: 'text/fhirpath',
                expression: '%LaunchPatient.name.family.first()',
            },
        },
        {
            text: 'Date of Birth',
            type: 'date',
            linkId: 'date-of-birth',
            initialExpression: {
                language: 'text/fhirpath',
                expression: '%LaunchPatient.birthDate',
            },
        },
        {
            text: 'ID',
            type: 'string',
            hidden: true,
            linkId: 'patientId',
            initialExpression: {
                language: 'text/fhirpath',
                expression: '%LaunchPatient.id',
            },
        },
    ],
};

const questRespPopulated = {
    resourceType: 'QuestionnaireResponse',
    questionnaire: null,
    item: [
        {
            linkId: 'Demographics',
            text: 'Demographics',
            item: [
                {
                    linkId: 'first-name',
                    text: 'First Name',
                    answer: [{ valueString: 'Jane' }],
                },
                {
                    linkId: 'middle-name',
                    text: 'Middle Name',
                    answer: [{ valueString: 'Jr.' }],
                },
                {
                    linkId: 'last-name',
                    text: 'Last Name',
                    answer: [{ valueString: 'Smith' }],
                },
                {
                    linkId: 'date-of-birth',
                    text: 'Date of Birth',
                    answer: [{ valueDate: '1980-01-01' }],
                },
                {
                    linkId: 'gender',
                    text: 'Gender',
                    answer: [{ valueString: 'Female' }],
                },

                { linkId: 'patientId', text: 'ID', answer: [{ valueString: 'patient-1' }] },
            ],
        },
    ],
};

const mappingListDemo1 = [{ resourceType: 'Mapping', id: 'demo-1' }];

const mappingListDemo3 = [
    { resourceType: 'Mapping', id: 'demo-1' },
    { resourceType: 'Mapping', id: 'demo-2' },
];

const mappingDemo1 = mappingDemo1Fixture;

const mappingDemo1New = {
    ...mappingDemo1Fixture,
    body: {
        type: 'transaction',
        entry: [
            {
                request: mappingDemo1Fixture.body.entry[0].request,
                resource: { birthDate: '2000-01-01' },
            },
        ],
        resourceType: 'Bundle',
    },
};

const batchRequestDemo1 = {
    type: 'transaction',
    entry: [
        {
            request: { url: '/Patient/patient', method: 'PATCH' },
            resource: {
                name: [{ given: ['Jane', 'Jr.'], family: 'Smith' }],
                birthDate: '1980-01-01',
                resourceType: 'Patient',
            },
        },
    ],
    resourceType: 'Bundle',
};

export const EXPECTED_RESOURCES = {
    patient,
    questionnaire,
    questionnaireFHIR,
    newQuestionnaireFHIRItem,
    newQuestionnaireFHIR,
    questRespPopulated,
    mappingListDemo1,
    mappingListDemo3,
    mappingDemo1,
    mappingDemo1New,
    batchRequestDemo1,
};
