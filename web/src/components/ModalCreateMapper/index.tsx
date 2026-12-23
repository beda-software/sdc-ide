import { Mapping } from '@beda.software/aidbox-types';
import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { Button } from 'web/src/components/Button';
import { InputField } from 'web/src/components/InputField';

import s from './ModalCreateMapper.module.scss';

interface ModalCreateMapperProps {
    saveMapping: (partialMapping: Partial<Mapping>) => void;
    closeModal: () => void;
    mappings: Mapping[];
}

export function ModalCreateMapper({ saveMapping, closeModal, mappings }: ModalCreateMapperProps) {
    const mappingIds = useMemo(() => mappings.map((m) => m.id), [mappings]);
    const [mappingId, setMappingId] = useState(mappingIds[0] || '');

    return (
        <div className={s.wrapper}>
            <div className={s.window}>
                <div>Do you want to add a new mapper?</div>
                {mappingIds.length ? (
                    <div style={{ fontSize: 12, color: 'red' }}>
                        Mapping id in use: {mappingIds.join(', ')}
                    </div>
                ) : null}
                <InputField
                    input={{
                        value: mappingId,
                        onChange: (e) => setMappingId(e.target.value),
                        onBlur: () => {},
                        onFocus: () => {},
                    }}
                    required
                    label="Mapping id"
                />
                <Button
                    onClick={() => {
                        if (mappingIds.includes(mappingId)) {
                            toast.error(
                                `The id ${mappingId} is already in use for Mapping. Please use another id.`,
                            );

                            return;
                        }

                        if (mappingId) {
                            saveMapping({ id: mappingId, type: 'FHIRPath' });
                            closeModal();
                        }
                    }}
                >
                    Save
                </Button>
                <Button
                    variant="secondary"
                    onClick={() => {
                        closeModal();
                    }}
                >
                    Cancel
                </Button>
            </div>
        </div>
    );
}
