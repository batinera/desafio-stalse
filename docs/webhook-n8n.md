# n8n e webhook

## Quando o webhook dispara

O backend envia um `POST` para o n8n quando:

- o status muda para `closed`, ou
- a prioridade muda para `high`.

Só a transição dispara: um ticket que já estava fechado não gera evento de novo.

## Endereço

- Com Docker: `http://n8n:5678/webhook/ticket-event` (rede do compose).
- Sem Docker: `http://localhost:5678/webhook/ticket-event`.

Se o n8n estiver fora do ar, o PATCH continua respondendo 200 e a falha aparece no log do backend (`docker compose logs -f backend`).

## Payload

Exemplo de ticket fechado:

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

## Importar e publicar o workflow

1. Em `http://localhost:5678`, menu **⋯** ao lado do nome do workflow → **Import from file** → `n8n/workflow.json`.
2. Clique em **Publish**. Sem isso, o webhook de produção não responde.

O workflow tem dois nós: um **Webhook** (`POST /webhook/ticket-event`) e um **HTTP Request** que encaminha o corpo recebido para `https://httpbin.org/post`. Para ver a execução, abra **Executions** no n8n. Os prints estão em [Interface](interface.md).

**Atenção:** esse destino é um serviço externo de teste. O corpo inclui o nome do cliente. Com dados reais, troque o destino.
