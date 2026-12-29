# Próximos passos

O que fazer para levar o projeto de MVP a uma aplicação de produção, em ordem de prioridade.

## 1. Autenticação

- **API:** login para proteger a alteração de tickets e o dashboard. O `/health` continua público, para o monitoramento.
- **Frontend:** tela de login e rotas protegidas.
- **n8n:** usuário administrador com senha forte e 2FA, e acesso separado para quem só executa workflows.

## 2. Segurança do webhook

Hoje qualquer requisição pode disparar o workflow do n8n. O próximo passo é o n8n aceitar só chamadas assinadas pelo backend, com uma chave secreta e validação de horário, para evitar reenvio de requisições antigas.

## 3. Fila para os dados do CSV

Hoje o ETL roda à mão e gera um arquivo. Para dados que chegam com frequência:

- o CSV entra em um armazenamento de arquivos, e não no repositório;
- uma fila recebe cada novo arquivo e um worker grava os tickets no banco;
- registros inválidos ficam separados, com o motivo do erro, em vez de travar a carga;
- os dados do CSV e os tickets da API passam a vir do mesmo banco, e as métricas são calculadas a partir dele.

Para um CSV mensal, o ETL atual basta. A fila vale quando o volume ou o número de fontes crescer.

## 4. Outros itens para produção

- **Banco:** PostgreSQL, no lugar do SQLite.
- **API:** paginação na lista de tickets.
- **Observabilidade:** logs estruturados e alertas de erro.
- **Segredos:** nenhuma senha no repositório; usar o gerenciador de segredos da plataforma de deploy.
- **HTTPS:** um proxy na frente de tudo, com certificado.
- **CI:** rodar testes, lint e build a cada alteração.
- **Testes de ponta a ponta:** o fluxo completo na interface.
- **Backup:** do banco e dos dados do n8n, com teste de restauração.
