# Rodar tudo com Docker

Com Docker e `docker compose` instalados, um único comando sobe n8n, backend e frontend, a partir da raiz do projeto:

```bash
docker compose up -d --build
```

A primeira vez demora, porque baixa as imagens e faz o build. Medido em WSL2 com as imagens base já locais, o build sem cache de backend e frontend levou cerca de 2 minutos. O download da imagem do n8n (cerca de 1,1 GB) soma a isso e depende da conexão. Os próximos `up` são rápidos.

Mesmo com as imagens prontas, o primeiro boot do n8n é um pouco mais lento: ele cria o banco no volume vazio e roda as migrations iniciais. Em uma máquina com as imagens em cache, isso leva alguns segundos. Os serviços ficam prontos em cerca de 10 a 15 segundos depois do `up`. Se o frontend abrir antes de o workflow do n8n estar publicado, espere a etapa de [primeira vez: n8n](#primeira-vez-n8n) antes de testar o webhook.

## Serviços

| Serviço     | Endereço                              |
| ----------- | ------------------------------------- |
| Frontend    | http://localhost:3000                 |
| Backend     | http://localhost:5080                 |
| Swagger     | http://localhost:5080/swagger         |
| n8n         | http://localhost:5678                 |
| Uptime Kuma | http://localhost:3001 (monitoramento) |

As portas são publicadas só em `127.0.0.1`, então os serviços não ficam acessíveis de outros dispositivos da rede. Para expor, use um proxy reverso com autenticação.

Antes de subir, confira que as portas 3000, 3001, 5080 e 5678 estão livres. Se tiver o backend (`dotnet run`) ou o frontend (`npm run dev`) rodando fora do Docker, pare-os.

## Primeira vez: n8n

Abra `http://localhost:5678`, crie a conta local e importe o workflow (ver [n8n e webhook](webhook-n8n.md)). Se você já tinha o n8n configurado, o workflow continua no volume `n8n_n8n_data` e este passo não é necessário.

## ETL em container

O ETL não sobe com o `up`. Rode quando quiser regerar as métricas, com o CSV em `data/raw/technical_support.csv`:

```bash
docker compose --profile etl run --rm etl
```

Saída esperada: `2330 tickets processados -> /app/processed/metrics.json`.

## Parar e resetar

```bash
docker compose down
```

Isso para os containers e mantém os dados (tickets e workflow do n8n).

Para voltar os tickets aos 20 de exemplo, remova só o volume dos tickets:

```bash
docker compose down
docker volume rm desafio-stalse_backend_data
```

**Não use `docker compose down -v`**: ele também apaga o volume `n8n_n8n_data`, com o workflow importado.

## Versões

- n8n fixado em `docker.n8n.io/n8nio/n8n:3.7.6`.
- Backend e frontend usam os Dockerfiles de cada pasta. O frontend roda como usuário `node`.
