# Stage 1: Build React frontend
FROM node:20-alpine AS frontend-build

WORKDIR /build

COPY apps/deedbox/frontend/package*.json ./
RUN npm install

COPY apps/deedbox/frontend/ ./
RUN npm run build

# Stage 2: Python runtime
FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends tini curl \
    && rm -rf /var/lib/apt/lists/*

RUN addgroup --system app && adduser --system --ingroup app app

WORKDIR /app

RUN pip install --no-cache-dir --upgrade pip

COPY platform/shared/auth-middleware-python /tmp/auth-middleware
RUN pip install --no-cache-dir /tmp/auth-middleware && rm -rf /tmp/auth-middleware

COPY apps/deedbox/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=app:app apps/deedbox/deedbox_api/ ./deedbox_api/
COPY --chown=app:app apps/deedbox/alembic/ ./alembic/
COPY --chown=app:app apps/deedbox/alembic.ini .

COPY --from=frontend-build --chown=app:app /build/../static ./static/

RUN mkdir -p /data/documents /data/photos && chown -R app:app /data

USER app

EXPOSE 3006

ENTRYPOINT ["tini", "--"]
CMD ["uvicorn", "deedbox_api.main:app", "--host", "0.0.0.0", "--port", "3006"]
