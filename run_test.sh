#!/bin/sh
set -e

if [ -f ".env.test.local" ]; then
    export `cat .env.test.local`
fi

if [ -z "${AIDBOX_LICENSE}" ]; then
    echo "AIDBOX_LICENSE is required to run tests"
    exit 1
fi

COMPOSE_FILES="-f docker-compose.tests.yaml"

docker compose $COMPOSE_FILES pull
docker compose $COMPOSE_FILES up -d --wait --wait-timeout 300 backend devbox fixtures fhirpath-mapping || {
    compose_status=$?
    set +e
    docker compose $COMPOSE_FILES ps -a
    for container_id in $(docker compose $COMPOSE_FILES ps -aq backend devbox devbox-healthcheck); do
        docker inspect --format '{{.Name}} {{json .State}}' "$container_id"
    done
    docker compose $COMPOSE_FILES logs --no-color --tail 200 backend devbox-db devbox devbox-healthcheck
    exit "$compose_status"
}
curl --fail-with-body -u root:secret 'http://localhost:8181/$load' -H 'accept: application/json' -H 'content-type: application/json' --request POST --data '{"source":"http://fixtures/demo-data.ndjson.gz"}'

for mapping_id in demo-1 demo-2 additional-info-extract allergy-extract immunization-extract diet-extract; do
    mapping=$(curl --fail --silent --show-error -u root:secret -H 'accept: application/json' "http://localhost:8181/Mapping/$mapping_id")
    printf '%s' "$mapping" | node -e '
        const mapping = JSON.parse(require("fs").readFileSync(0, "utf8"));
        if (mapping.resourceType !== "Mapping" || mapping.id !== process.argv[1] || mapping.type !== "FHIRPath") {
            throw new Error("Missing FHIRPath mapping fixture " + process.argv[1]);
        }
    ' "$mapping_id"
done

yarn test "$@"
