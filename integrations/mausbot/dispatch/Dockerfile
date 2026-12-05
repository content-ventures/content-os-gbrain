FROM node:24.22.2-trixie-slim@sha256:0820eaa85e07d0490446dd01d14707e17e6108a36988cf374899cd057eb3812d
WORKDIR /opt/content-os-vigia
COPY --chown=node:node queue.mjs service.mjs ./
USER node
ENTRYPOINT ["node", "/opt/content-os-vigia/service.mjs"]
