# Mini Inbox

Caixa de tickets de suporte com backend em .NET 10, frontend em Next.js, ETL em Python (pandas) e um workflow no n8n que recebe eventos do backend.

## Estrutura do repositório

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

## Pré-requisitos

- .NET SDK 10
- Node.js 20 ou superior, com npm
- Python 3.11 ou superior
- Docker com `docker compose`, para o n8n (e para rodar tudo em containers)

## Backend (.NET 10)

```bash
cd backend
dotnet run
```

Sobe em `http://localhost:5080`. Na primeira execução cria `backend/database.db` com 20 tickets de exemplo.

## Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:3000`. A API usada é `http://localhost:5080`; para mudar, defina `NEXT_PUBLIC_API_URL`.

## ETL (métricas)

Dataset usado: [suvroo/technical-support-dataset no Kaggle](https://www.kaggle.com/datasets/suvroo/technical-support-dataset).

Baixe o arquivo `Technical Support Dataset.csv` e salve em `data/raw/` com o nome `technical_support.csv`. O CSV não vai para o repositório.

```bash
cd data
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python etl.py
```

Saída esperada: `2330 tickets processados -> .../data/processed/metrics.json`.

O `data/processed/metrics.json` já vem no repositório, então o backend e o dashboard funcionam sem rodar o ETL.

## n8n

```bash
docker compose -f n8n/docker-compose.yml up -d
```

Abra `http://localhost:5678`, importe `n8n/workflow.json` e publique. Detalhes em [n8n e webhook](docs/webhook-n8n.md).

## Tudo com Docker

Um comando sobe n8n, backend, frontend e monitoramento:

```bash
docker compose up -d --build
```

Veja [Rodar tudo com Docker](docs/docker.md).

## Testes

Backend (xUnit), cobre as regras que decidem quando o webhook é disparado:

```bash
dotnet test tests/Backend.Tests
```

Frontend (lógica pura: rótulos, busca, filtro e ordenação dos tickets). Usa `node:test` e `tsc`, sem dependências novas:

```bash
cd frontend
npm test
```

## Documentação

- [Rodar tudo com Docker](docs/docker.md): serviços, ETL em container, reset de dados
- [API (Swagger)](http://localhost:5080/swagger): contrato, endpoints, schemas e erros, com o backend rodando
- [n8n e webhook](docs/webhook-n8n.md): quando dispara, payload, importar o workflow
- [Monitoramento](docs/monitoring.md): health checks, Uptime Kuma, alertas
- [Interface](docs/interface.md): prints das telas e do fluxo no n8n
- [Próximos passos](docs/next-steps.md): autenticação, webhook seguro, fila para os dados e o que falta para produção
