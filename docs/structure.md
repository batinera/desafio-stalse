# Estrutura do repositório

```
backend/            API .NET 10 (Program.cs, rotas, EF Core, seeds, Dockerfile)
frontend/           Next.js (App Router): tickets, detalhe e dashboard (Dockerfile)
data/               ETL (etl.py), requirements.txt, Dockerfile, raw/ (CSV do Kaggle) e processed/ (metrics.json)
n8n/                docker-compose.yml do n8n e workflow.json
tests/              testes xUnit do backend (regras do webhook)
docs/               documentação detalhada
screenshots/        prints da interface e do fluxo no n8n
docker-compose.yml  n8n, backend, frontend e Uptime Kuma em containers
```
