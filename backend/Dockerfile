# Contexto de build: raiz do repositório (precisa do data/processed/metrics.json).
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY backend/Backend.csproj ./
RUN dotnet restore Backend.csproj
COPY backend/ ./
RUN dotnet publish Backend.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
COPY backend/Seeds ./Seeds
# O appsettings aponta MetricsPath para ../data/processed/metrics.json; com ContentRoot em /app, o caminho é /data/processed.
COPY data/processed/metrics.json /data/processed/metrics.json
RUN mkdir -p /var/lib/inbox && chown app:app /var/lib/inbox \
    && apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
# Urls do appsettings.json é localhost:5080; a variável Urls (mesma chave) sobrescreve para escutar em todas as interfaces.
ENV Urls=http://+:5080 \
    ConnectionStrings__Default="Data Source=/var/lib/inbox/database.db"
USER app
EXPOSE 5080
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD curl -fsS http://localhost:5080/health || exit 1
ENTRYPOINT ["dotnet", "Backend.dll"]
