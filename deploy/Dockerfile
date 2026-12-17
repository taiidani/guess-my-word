# Packages the binary built by `mise run build` (see .github/workflows/main.yml).
# The binary must be a static linux/amd64 build:
#   GOOS=linux GOARCH=amd64 mise run build
FROM alpine:latest

RUN adduser -D appuser
USER appuser

COPY guess-my-word /guess-my-word

EXPOSE 3000
ENTRYPOINT ["/guess-my-word"]
