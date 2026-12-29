# Testes

## Backend (xUnit)

```bash
dotnet test tests/Backend.Tests
```

Cobrem as regras que decidem quando o webhook é disparado (`TicketRules.WebhookReasons`).

## Frontend (lógica pura)

```bash
cd frontend
npm test
```

Cobrem os rótulos e formatações (`lib/labels.ts`) e a busca, o filtro e a ordenação dos tickets (`lib/tickets.ts`). Os testes ficam em `frontend/tests/unit/`, usam o `node:test` nativo e não exigem dependências novas: o `tsc` compila para `.test-build/` antes de rodar.
