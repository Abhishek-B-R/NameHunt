# Same image the droplet ran (built by .github/workflows/deploy.yml), plus a local Redis
# because Containers have no sidecars. Redis here only holds the price cache and BullMQ jobs,
# so losing it when the container sleeps is fine.
FROM docker.io/abhibr/namehunt-backend:latest

USER root
RUN apt-get update && apt-get install -y --no-install-recommends redis-server \
    && rm -rf /var/lib/apt/lists/*

ENV REDIS_URL=redis://127.0.0.1:6379 \
    PORT=8080 \
    NODE_ENV=production \
    PW_CONCURRENCY=2

CMD ["sh", "-c", "redis-server --daemonize yes --save '' --appendonly no; rm -f /tmp/.X99-lock /tmp/.X11-unix/X99; Xvfb :99 -screen 0 1920x1080x24 -nolisten tcp & exec node dist/index.js"]
