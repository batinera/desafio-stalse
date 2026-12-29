# Mini Inbox

Caixa de tickets de suporte com backend em .NET 10, frontend em Next.js, ETL em Python (pandas) e um workflow no n8n que recebe eventos do backend.

**Índice:** [Início rápido](#início-rápido) · [Visão geral](#visão-geral) · [Pré-requisitos](#pré-requisitos) · [Dataset](#dataset) · [Como rodar](#como-rodar) · [Monitoramento](#monitoramento) · [Testes](#testes) · [Endpoints](#endpoints) · [Webhook para o n8n](#webhook-para-o-n8n) · [Interface](#interface) · [Fluxo no n8n](#fluxo-no-n8n) · [Decisões e limitações](#decisões-e-limitações) · [Estrutura](#estrutura)

## Início rápido

Com Docker instalado e as portas 3000, 5080, 5678 e 3001 livres:

```bash
docker compose up -d --build
```

Depois abra `http://localhost:3000`. Na primeira vez, importe o workflow no n8n (`http://localhost:5678`, veja o passo 2 da [Opção A](#opção-a-tudo-com-docker-recomendado)). O guia completo está em [Como rodar](#como-rodar).

## Visão geral

- **Backend (.NET 10, ASP.NET Core Minimal APIs + SQLite via EF Core):** lista e atualiza tickets, devolve as métricas geradas pelo ETL e dispara um webhook para o n8n quando um ticket é fechado ou vira prioridade alta.
- **Frontend (Next.js, App Router):** tela de tickets com busca e ordenação, detalhe do ticket para mudar status e prioridade, e dashboard com as métricas.
- **ETL (Python + pandas):** lê o dataset do Kaggle e gera `data/processed/metrics.json`.
- **n8n:** um workflow com um nó Webhook e um nó HTTP Request.

## Pré-requisitos

**Caminho com Docker (recomendado):** só Docker com `docker compose` (Docker Desktop ou Docker Engine + plugin do Compose).

**Caminho sem Docker:** .NET SDK 10, Node.js 20 ou superior com npm, Python 3.11 ou superior. O n8n continua exigindo Docker nos dois caminhos.

## Dataset

Dataset usado: [suvroo/technical-support-dataset](https://www.kaggle.com/datasets/suvroo/technical-support-dataset) (Kaggle).

Baixe o arquivo `Technical Support Dataset.csv` e salve em `data/raw/` com o nome `technical_support.csv`. O CSV não vai para o repositório.

## Como rodar

### Opção A: tudo com Docker (recomendado)

Antes de começar, confira que as portas **3000**, **5080** e **5678** estão livres. Se você tiver o backend (`dotnet run`) ou o frontend (`npm run dev`) rodando fora do Docker, pare-os com `Ctrl+C`.

**Passo 1. Subir tudo**

Na raiz do projeto:

```bash
docker compose up -d --build
```

A primeira vez demora, porque baixa as imagens e faz o build do backend e do frontend. Depois disso, os próximos `up` são rápidos.

Ao final, sobem três serviços:

| Serviço     | Endereço                              |
| ----------- | ------------------------------------- |
| Frontend    | http://localhost:3000                 |
| Backend     | http://localhost:5080                 |
| n8n         | http://localhost:5678                 |
| Uptime Kuma | http://localhost:3001 (monitoramento) |

**Passo 2. Configurar o n8n (só na primeira vez)**

Abra `http://localhost:5678`, crie a conta local e importe o workflow:

1. Menu **⋯** ao lado do nome do workflow → **Import from file** → escolha `n8n/workflow.json`.
2. Clique em **Publish**. Sem isso, o webhook de produção não responde.

Se você já tinha o n8n configurado antes, o workflow continua no volume `n8n_n8n_data` e este passo não é necessário.

**Passo 3. Conferir**

```bash
curl -s localhost:5080/tickets | head -c 200
```

Deve listar os tickets de exemplo. Depois abra `http://localhost:3000` e navegue pelas telas.

**Passo 4 (opcional). Gerar as métricas novamente com o ETL**

O arquivo `data/processed/metrics.json` já vem pronto no repositório, então este passo não é obrigatório. Para regerar a partir do CSV do Kaggle (ver a seção [Dataset](#dataset)):

```bash
docker compose --profile etl run --rm etl
```

Saída esperada: `2330 tickets processados -> /app/processed/metrics.json`. O ETL não sobe junto com o `up`; só roda quando você pede.

**Parar**

```bash
docker compose down
```

Isso para os containers e mantém os dados (tickets e workflow do n8n).

Para voltar os tickets aos 20 de exemplo, remova só o volume dos tickets:

```bash
docker compose down
docker volume rm desafio-stalse_backend_data
```

Não use `docker compose down -v`: ele também apaga o volume `n8n_n8n_data`, com o workflow importado.

### Opção B: sem Docker para backend e frontend

Use esta opção se quiser rodar o backend e o frontend direto na máquina. O n8n continua em Docker.

**Passo 1. ETL (opcional)**

```bash
cd data
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python etl.py
```

**Passo 2. n8n**

```bash
docker compose -f n8n/docker-compose.yml up -d
```

Configure como no Passo 2 da Opção A (importar `n8n/workflow.json` e publicar). Aqui o backend chama o n8n em `http://localhost:5678`.

**Passo 3. Backend** (em outro terminal)

```bash
cd backend
dotnet run
```

Sobe em `http://localhost:5080`. Na primeira execução cria `backend/database.db` com 20 tickets de exemplo (`backend/Seeds/tickets.json`). Para reiniciar com os dados originais, pare o backend e apague esse arquivo.

**Passo 4. Frontend** (em outro terminal)

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:3000`. A URL da API é `http://localhost:5080` por padrão. Para mudar, defina `NEXT_PUBLIC_API_URL`.

## Monitoramento

Com Docker, o monitoramento sobe junto com o resto e é feito pelo **Uptime Kuma** (`http://localhost:3001`). Ele é uma ferramenta self-hosted, gratuita e sem conta externa.

- **Health checks do Docker.** Backend e frontend têm `HEALTHCHECK` nos Dockerfiles. Para ver o estado:

  ```bash
  docker compose ps
  ```

  A coluna `STATUS` mostra `(healthy)` ou `(unhealthy)`.

- **Painel do Uptime Kuma.** Na primeira vez, abra `http://localhost:3001` e crie o usuário administrador. Depois cadastre três monitores do tipo **HTTP(s)**, com intervalo de 60 segundos. Dentro da rede do compose, os endereços usam o nome dos serviços:

  | Nome do monitor | URL                            | Espera   |
  | --------------- | ------------------------------ | -------- |
  | Backend         | `http://backend:5080/health`   | HTTP 200 |
  | Frontend        | `http://frontend:3000/tickets` | HTTP 200 |
  | n8n             | `http://n8n:5678/healthz`      | HTTP 200 |

- **Logs.** Erros do backend (por exemplo, falha ao enviar o webhook para o n8n) aparecem em:

  ```bash
  docker compose logs -f backend
  ```

Os dados do Uptime Kuma ficam no volume `desafio-stalse_uptime_kuma_data`. `docker compose down` não os apaga.

## Testes

```bash
dotnet test tests/Backend.Tests
```

Os testes cobrem as regras que decidem quando o webhook é disparado (`TicketRules.WebhookReasons`).

## Endpoints

| Método | Rota            | Descrição                                                           |
| ------ | --------------- | ------------------------------------------------------------------- |
| GET    | `/tickets`      | Lista os tickets, mais recentes primeiro                            |
| GET    | `/tickets/{id}` | Detalhe de um ticket                                                |
| PATCH  | `/tickets/{id}` | Altera `status` e/ou `priority`                                     |
| GET    | `/metrics`      | Devolve o `metrics.json` gerado pelo ETL                            |
| GET    | `/health`       | Health check: 200 com `healthy` se a API acessa o banco, 503 se não |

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

O backend envia um `POST` para o n8n quando:

- o status muda para `closed`, ou
- a prioridade muda para `high`.

Só a transição dispara o webhook: um ticket que já estava fechado não gera evento de novo.

O endereço do webhook depende de como você roda o projeto:

- Com Docker (Opção A): `http://n8n:5678/webhook/ticket-event`, dentro da rede do compose.
- Sem Docker (Opção B): `http://localhost:5678/webhook/ticket-event`.

Se o n8n estiver fora do ar, o PATCH continua respondendo 200 e a falha aparece no log do backend.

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

O workflow (`n8n/workflow.json`) tem dois nós: um **Webhook**, que recebe o `POST /webhook/ticket-event`, e um **HTTP Request**, que encaminha o corpo recebido para `https://httpbin.org/post`. Nos prints abaixo, a execução mostra o evento chegando e a resposta do HTTP Request.

Print do fluxo executado no n8n (entrada do Webhook):

![Execução no n8n](screenshots/n8n-flow.png)

Print da saída do HTTP Request:

![Saída do HTTP Request](screenshots/n8n-output.png)

## Decisões e limitações

- **Tickets e métricas vêm de fontes diferentes.** Os tickets do banco são os 20 de exemplo, criados à mão em `backend/Seeds/tickets.json`. As métricas vêm do dataset do Kaggle. Por isso, o total do dashboard (2.330) não corresponde ao número de tickets na tela de tickets (20).
- **Banco criado automaticamente.** O backend usa `EnsureCreated`, sem migrations, para manter o projeto simples.
- **Valores em inglês, interface em português.** Canal, status e prioridade são guardados em inglês e traduzidos na interface. Os canais do dataset são `email`, `chat` e `phone`.
- **Sem autenticação.** A API e o webhook são locais, para o teste.
- **CORS liberado só para `http://localhost:3000`.** Para expor o frontend em outro endereço, é preciso ajustar `Program.cs`.

## Estrutura

```
backend/            API .NET 10 (Program.cs, rotas, EF Core, seeds, Dockerfile)
frontend/           Next.js (App Router): tickets, detalhe e dashboard (Dockerfile)
data/               ETL (etl.py), requirements.txt, Dockerfile, raw/ (CSV do Kaggle) e processed/ (metrics.json)
n8n/                docker-compose.yml do n8n e workflow.json
tests/              testes xUnit do backend (regras do webhook)
docker-compose.yml  n8n, backend e frontend em containers (sobe tudo com um comando)
screenshots/        prints da interface e do fluxo no n8n
```
