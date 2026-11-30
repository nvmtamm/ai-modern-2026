FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Cache NuGet dependencies before copying full backend source
COPY backend/src/TeamApi/TeamApi.csproj backend/src/TeamApi/TeamApi.csproj
RUN dotnet restore backend/src/TeamApi/TeamApi.csproj

# Copy backend sources and clear any host bin/obj directories before publishing
COPY backend/ backend/
RUN find backend -type d \( -name bin -o -name obj \) -prune -exec rm -rf {} + \
    && dotnet publish backend/src/TeamApi/TeamApi.csproj -c Release -o /app/publish -p:TreatWarningsAsErrors=true /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Install curl for reliable container HEALTHCHECK probes against /health
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

RUN groupadd --system appuser \
    && useradd --system --gid appuser --no-create-home appuser

COPY --from=build /app/publish ./
COPY data/team-seed.json ./data/team-seed.json

RUN chown -R appuser:appuser /app

USER appuser

ENV ASPNETCORE_URLS=http://0.0.0.0:5000 \
    TEAM_SEED_PATH=/app/data/team-seed.json

EXPOSE 5000

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -fsS http://127.0.0.1:5000/health || exit 1

ENTRYPOINT ["dotnet", "TeamApi.dll"]
