# Monitoramento

Com Docker, o monitoramento sobe junto com o resto e é feito pelo **Uptime Kuma** em `http://localhost:3001`. É self-hosted, gratuito e não exige conta externa.

## Health checks do Docker

Backend e frontend têm `HEALTHCHECK` nos Dockerfiles. Para ver o estado:

```bash
docker compose ps
```

A coluna `STATUS` mostra `(healthy)` ou `(unhealthy)`.

## Painel do Uptime Kuma

Na primeira vez, abra `http://localhost:3001` e crie o usuário administrador. Depois cadastre três monitores do tipo **HTTP(s)**, com intervalo de 60 segundos. Dentro da rede do compose, os endereços usam o nome dos serviços:

| Nome do monitor | URL                            | Espera   |
| --------------- | ------------------------------ | -------- |
| Backend         | `http://backend:5080/health`   | HTTP 200 |
| Frontend        | `http://frontend:3000/tickets` | HTTP 200 |
| n8n             | `http://n8n:5678/healthz`      | HTTP 200 |

Os dados do Uptime Kuma ficam no volume `desafio-stalse_uptime_kuma_data`. `docker compose down` não os apaga.

## Alertas

Os alertas (Slack, e-mail, etc.) não vêm configurados. Para configurar: **Settings → Notifications → Setup Notification** no Uptime Kuma, e associe o canal aos monitores. URLs de webhook e senhas SMTP são segredos: fique com eles na UI, sem colocar no repositório.

## Logs

Erros do backend, como falha no envio do webhook, aparecem em:

```bash
docker compose logs -f backend
```
