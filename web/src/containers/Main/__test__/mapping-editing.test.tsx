import { Mapping } from '@beda.software/aidbox-types';
import {
    failure,
    isFailure,
    isSuccess,
    RemoteDataResult,
    success,
} from '@beda.software/remote-data';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { Parameters, Questionnaire, QuestionnaireResponse } from 'fhir/r4b';
import { MemoryRouter } from 'react-router-dom';
import { ModalCreateMapper } from 'web/src/components/ModalCreateMapper';
import {
    createFHIRResource,
    getFHIRResource,
    saveFHIRResource,
    service,
} from 'web/src/services/initialize';

import { mappingExtensionUrl } from 'shared/src/constants';

import { useMain } from '../useMain';

vi.mock('web/src/services/initialize', () => ({
    service: vi.fn(),
    createFHIRResource: vi.fn(),
    saveFHIRResource: vi.fn(),
    getFHIRResource: vi.fn(),
}));

const questionnaire: Questionnaire = { resourceType: 'Questionnaire', id: 'test', status: 'draft' };

test('manual mapper creation creates an explicitly typed FHIRPath mapping', () => {
    const saveMapping = vi.fn();
    render(<ModalCreateMapper saveMapping={saveMapping} closeModal={vi.fn()} mappings={[]} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'manual' } });
    fireEvent.click(screen.getByText('Save'));
    expect(saveMapping).toHaveBeenCalledWith({ id: 'manual', type: 'FHIRPath' });
});

test('creates a mapping, links it to its questionnaire, and saves an edited template', async () => {
    vi.mocked(service).mockImplementation(async (request) => {
        if (
            request.url === 'Questionnaire/test' ||
            request.url === 'Questionnaire/test/$assemble'
        ) {
            return success(questionnaire);
        }
        return failure({});
    });
    vi.mocked(getFHIRResource).mockResolvedValue(failure({}));
    vi.mocked(createFHIRResource).mockImplementation(async (resource) => success(resource));
    vi.mocked(saveFHIRResource).mockImplementation(async (resource) => success(resource));

    const { result } = renderHook(() => useMain('test'), { wrapper: MemoryRouter });
    await waitFor(() => expect(isSuccess(result.current.originalQuestionnaireRD)).toBe(true));

    const mapping: Mapping = {
        resourceType: 'Mapping',
        id: 'manual',
        type: 'FHIRPath',
        body: { resourceType: 'Bundle', type: 'transaction' },
    };
    await act(async () => {
        await result.current.manager.createMapping(mapping);
    });
    expect(createFHIRResource).toHaveBeenCalledWith(mapping);
    expect(saveFHIRResource).toHaveBeenCalledWith({
        ...questionnaire,
        extension: [{ url: mappingExtensionUrl, valueReference: { reference: 'Mapping/manual' } }],
    });

    const edited = {
        ...mapping,
        body: {
            ...mapping.body,
            entry: [
                {
                    request: {
                        method: 'PUT',
                        url: 'Patient/{{ QuestionnaireResponse.subject.reference }}',
                    },
                },
            ],
        },
    };
    await act(async () => {
        await result.current.manager.saveMapping(edited);
    });
    expect(saveFHIRResource).toHaveBeenCalledWith(edited);
    expect(result.current.mappingRD).toEqual(success(edited));
});

test('the initial questionnaire picker opens without requesting a missing questionnaire', async () => {
    vi.mocked(service).mockClear();
    const { result } = renderHook(() => useMain(), { wrapper: MemoryRouter });
    await waitFor(() => expect(isFailure(result.current.originalQuestionnaireRD)).toBe(true));
    expect(result.current.originalQuestionnaireRD).toMatchObject({
        error: {
            issue: [{ diagnostics: 'Select or create a questionnaire' }],
        },
    });
    expect(service).not.toHaveBeenCalled();
});

test('populates the selected questionnaire when switching and returning to the picker', async () => {
    const populatedIds: Array<string | undefined> = [];
    let switching = false;
    let completeStalePopulation: (() => void) | undefined;

    vi.mocked(service).mockImplementation(async (request) => {
        if (request.url === '/Questionnaire/$populate') {
            const id = (request.data as Parameters).parameter?.find(
                (parameter) => parameter.name === 'questionnaire',
            )?.resource?.id;
            populatedIds.push(id);
            const response: QuestionnaireResponse = {
                resourceType: 'QuestionnaireResponse',
                status: 'in-progress',
                questionnaire: `Questionnaire/${id}`,
            };
            if (switching && id === 'first') {
                return new Promise<RemoteDataResult<QuestionnaireResponse>>((resolve) => {
                    completeStalePopulation = () => resolve(success(response));
                });
            }
            return success(response);
        }
        if (request.url?.startsWith('Questionnaire/')) {
            return success({ ...questionnaire, id: request.url.split('/')[1] });
        }
        return failure({});
    });
    vi.mocked(getFHIRResource).mockResolvedValue(failure({}));

    const { result, rerender } = renderHook(({ id }: { id?: string }) => useMain(id), {
        wrapper: MemoryRouter,
        initialProps: { id: undefined },
    });
    await waitFor(() => expect(isFailure(result.current.questionnaireResponseRD)).toBe(true));

    rerender({ id: 'first' });
    await waitFor(() =>
        expect(result.current.questionnaireResponseRD).toMatchObject({
            data: { inProgressQR: { questionnaire: 'Questionnaire/first' } },
        }),
    );

    switching = true;
    rerender({ id: 'second' });
    await waitFor(() =>
        expect(result.current.questionnaireResponseRD).toMatchObject({
            data: { inProgressQR: { questionnaire: 'Questionnaire/second' } },
        }),
    );
    await act(async () => {
        completeStalePopulation?.();
    });
    expect(result.current.questionnaireResponseRD).toMatchObject({
        data: {
            inProgressQR: { questionnaire: 'Questionnaire/second' },
            completedQR: { questionnaire: 'Questionnaire/second' },
        },
    });

    rerender({ id: undefined });
    await waitFor(() => expect(isFailure(result.current.questionnaireResponseRD)).toBe(true));
    expect(populatedIds).toEqual(['first', 'second']);
});
