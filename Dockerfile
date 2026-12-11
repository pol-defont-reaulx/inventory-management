# Image simple en deux étapes : build du front (Vite), puis runtime Python (API FastAPI).
# Le front construit est copié dans /app/static (l'API actuelle ne le sert pas encore).
FROM node:22-slim AS frontend
WORKDIR /client
COPY client/package.json client/.npmrc ./
RUN npm install --no-audit --no-fund
COPY client/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY server/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY server/ ./
COPY --from=frontend /client/dist ./static
RUN useradd -r -u 10001 app && chown -R app /app
USER app
EXPOSE 8001
CMD ["python", "main.py"]
