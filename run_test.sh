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
docker compose $COMPOSE_FILES up -d --wait backend devbox fixtures fhirpath-mapping
curl --fail-with-body -u root:secret 'http://localhost:8181/$load' -H 'accept: application/json' -H 'content-type: application/json' --request POST --data '{"source":"http://fixtures/demo-data.ndjson.gz"}'

yarn test "$@"
