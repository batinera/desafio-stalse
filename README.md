# Mini Inbox

Caixa de tickets de suporte com backend em .NET 10, frontend em Next.js, ETL em Python (pandas) e um workflow no n8n que recebe eventos do backend.

## Visão geral

- **Backend (.NET 10, ASP.NET Core Minimal APIs + SQLite via EF Core):** lista e atualiza tickets, devolve as métricas geradas pelo ETL e dispara um webhook para o n8n quando um ticket é fechado ou vira prioridade alta.
- **Frontend (Next.js, App Router):** tela de tickets com busca e ordenação, detalhe do ticket para mudar status e prioridade, e dashboard com as métricas.
- **ETL (Python + pandas):** lê o dataset do Kaggle e gera `data/processed/metrics.json`.
- **n8n:** um workflow com um nó Webhook e um nó HTTP Request.

## Pré-requisitos

- .NET SDK 10
- Node.js 20 ou superior, com npm
- Python 3.11 ou superior
- Docker (com `docker compose`), para o n8n

## Dataset

Dataset usado: [suvroo/technical-support-dataset](https://www.kaggle.com/datasets/suvroo/technical-support-dataset) (Kaggle).

Baixe o arquivo `Technical Support Dataset.csv` e salve em `data/raw/` com o nome `technical_support.csv`. O CSV não vai para o repositório.

## Como rodar

Execute as etapas nesta ordem, cada uma em um terminal.

### 1. ETL (gera as métricas)

```bash
cd data
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python etl.py
```

Saída esperada: `2330 tickets processados -> .../data/processed/metrics.json`.

Observação: o arquivo `data/processed/metrics.json` já vem versionado, então o backend funciona mesmo sem rodar o ETL. Rode o ETL se quiser regenerar as métricas a partir do CSV.

### 2. n8n

```bash
docker compose -f n8n/docker-compose.yml up -d
```

Abra `http://localhost:5678`, crie a conta local e importe o workflow:

1. Menu **⋯** ao lado do nome do workflow → **Import from file**, e escolha `n8n/workflow.json`.
2. Clique em **Publish** (o webhook de produção só responde com o workflow publicado).

O workflow escuta `POST /webhook/ticket-event` e encaminha o corpo com um HTTP Request para `https://httpbin.org/post`.

### 3. Backend

```bash
cd backend
dotnet run
```

Sobe em `http://localhost:5080`. Na primeira execução, cria o `backend/database.db` com 20 tickets de exemplo (`backend/Seeds/tickets.json`).

Para reiniciar com os dados originais, pare o backend e apague `backend/database.db`.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:3000`. A URL da API é `http://localhost:5080` por padrão. Para mudar, defina `NEXT_PUBLIC_API_URL`.

## Testes

```bash
dotnet test tests/Backend.Tests
```

Os testes cobrem as regras que decidem quando o webhook é disparado (`TicketRules.WebhookReasons`).

## Endpoints

| Método | Rota            | Descrição                                |
| ------ | --------------- | ---------------------------------------- |
| GET    | `/tickets`      | Lista os tickets, mais recentes primeiro |
| GET    | `/tickets/{id}` | Detalhe de um ticket                     |
| PATCH  | `/tickets/{id}` | Altera `status` e/ou `priority`          |
| GET    | `/metrics`      | Devolve o `metrics.json` gerado pelo ETL |

Corpo do PATCH (um ou os dois campos):

```json
{ "status": "closed", "priority": "high" }
```

Valores aceitos:

- `status`: `open`, `in_progress`, `closed`
- `priority`: `low`, `medium`, `high`

Erros seguem o formato `{ "code": "...", "message": "..." }`:

| Status HTTP | `code`                | Quando                                     |
| ----------- | --------------------- | ------------------------------------------ |
| 404         | `TICKET_NOT_FOUND`    | Ticket não existe                          |
| 400         | `EMPTY_PATCH`         | PATCH sem `status` nem `priority`          |
| 400         | `INVALID_STATUS`      | Status fora dos valores aceitos            |
| 400         | `INVALID_PRIORITY`    | Prioridade fora dos valores aceitos        |
| 503         | `METRICS_UNAVAILABLE` | `metrics.json` não encontrado (rode o ETL) |

## Webhook para o n8n

O backend envia um `POST` para `http://localhost:5678/webhook/ticket-event` quando:

- o status muda para `closed`, ou
- a prioridade muda para `high`.

Só a transição dispara o webhook: um ticket que já estava fechado não gera evento de novo. Se o n8n estiver fora do ar, o PATCH continua respondendo 200 e a falha aparece no log do backend.

Exemplo de payload (ticket fechado):

```json
{
  "event": "ticket.updated",
  "reasons": ["status_closed"],
  "ticket": {
    "id": 19,
    "created_at": "2026-12-29T08:10:00Z",
    "customer_name": "Sônia Vieira",
    "channel": "phone",
    "subject": "Integração com API falhando",
    "status": "closed",
    "priority": "high"
  },
  "sent_at": "2026-12-29T15:55:51.44755Z"
}
```

`reasons` pode conter `status_closed`, `priority_high` ou os dois.

## Interface

Tela de tickets no tema claro:

![Tickets no tema claro](screenshots/tickets-light.png)

Dashboard no tema claro:

![Dashboard no tema claro](screenshots/dashboard-light.png)

Tela de tickets no tema escuro:

![Tickets no tema escuro](screenshots/tickets-dark.png)

Dashboard no tema escuro:

![Dashboard no tema escuro](screenshots/dashboard-dark.png)

## Fluxo no n8n

Print do fluxo executado no n8n (entrada do Webhook):

![Execução no n8n](screenshots/n8n-flow.png)

Print da saída do HTTP Request:

![Saída do HTTP Request](screenshots/n8n-output.png)

## Decisões e limitações

- **Tickets e métricas vêm de fontes diferentes.** Os tickets do banco são os 20 de exemplo, criados à mão em `backend/Seeds/tickets.json`. As métricas vêm do dataset do Kaggle. Por isso, o total do dashboard (2.330) não corresponde ao número de tickets na tela de tickets (20).
- **Banco criado automaticamente.** O backend usa `EnsureCreated`, sem migrations, para manter o projeto simples.
- **Valores em inglês, interface em português.** Canal, status e prioridade são guardados em inglês e traduzidos na interface. Os canais do dataset são `email`, `chat` e `phone`.
- **Sem autenticação.** A API e o webhook são locais, para o teste.

## Estrutura

```
backend/      API .NET 10 (Program.cs, rotas, EF Core, seeds)
frontend/     Next.js (App Router): tickets, detalhe e dashboard
data/         ETL (etl.py), requirements.txt, raw/ (CSV do Kaggle) e processed/ (metrics.json)
n8n/          docker-compose.yml e workflow.json
screenshots/  prints da interface e do fluxo no n8n
```
