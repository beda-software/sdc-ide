#!/bin/sh -e
sed -i \
    -e "s|{{BASE_URL}}|$BASE_URL|g" \
    -e "s|{{AI_BUILDER_URL}}|$AI_BUILDER_URL|g" \
    -e "s|{{FHIR_MAPPING_LANGUAGE_URL}}|$FHIR_MAPPING_LANGUAGE_URL|g" \
    -e "s|{{FHIRPATH_MAPPING_URL}}|$FHIRPATH_MAPPING_URL|g" \
    -e "s|{{SHOW_DEMO_CREDENTIALS}}|${SHOW_DEMO_CREDENTIALS-true}|g" \
    -e "s|{{DEFAULT_QUESTIONNAIRE_ID}}|${DEFAULT_QUESTIONNAIRE_ID-demo-1}|g" \
    index.html

serve -n -s -l tcp://0.0.0.0:5000
