using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var snakeOptions = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower };

builder.Services.ConfigureHttpJsonOptions(o =>
    o.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower);

builder.Services.AddDbContext<AppDb>(o =>
    o.UseSqlite(builder.Configuration.GetConnectionString("Default")));

builder.Services.AddHttpClient("n8n", c => c.Timeout = TimeSpan.FromSeconds(5));

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:3000").AllowAnyHeader().AllowAnyMethod()));

// Contrato da API: Swagger UI em /swagger.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(o => o.SwaggerDoc("v1", new()
{
    Title = "Mini Inbox API",
    Version = "v1",
    Description = "API de tickets de suporte e métricas do ETL."
}));

var app = builder.Build();
app.UseCors();
app.UseSwagger();
app.UseSwaggerUI(o => o.SwaggerEndpoint("/swagger/v1/swagger.json", "Mini Inbox API v1"));

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDb>();
    db.Database.EnsureCreated();
    if (!db.Tickets.Any())
    {
        var seedPath = Path.Combine(app.Environment.ContentRootPath, "Seeds", "tickets.json");
        var seeds = JsonSerializer.Deserialize<List<Ticket>>(File.ReadAllText(seedPath), snakeOptions);
        db.Tickets.AddRange(seeds!);
        db.SaveChanges();
    }
}

app.MapGet("/tickets", async (AppDb db) =>
    Results.Ok(await db.Tickets.OrderByDescending(t => t.CreatedAt).ToListAsync()))
    .WithTags("Tickets").WithSummary("Lista os tickets, mais recentes primeiro")
    .Produces<List<Ticket>>(StatusCodes.Status200OK);

app.MapGet("/tickets/{id:int}", async (int id, AppDb db) =>
    await db.Tickets.FindAsync(id) is Ticket ticket
        ? Results.Ok(ticket)
        : ApiErrors.Error(ErrorCode.TicketNotFound, 404, $"Ticket {id} was not found."))
    .WithTags("Tickets").WithSummary("Detalhe de um ticket")
    .Produces<Ticket>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status404NotFound);

app.MapPatch("/tickets/{id:int}", async (int id, TicketPatch patch, AppDb db, ILogger<Program> log) =>
{
    if (patch.Status is null && patch.Priority is null)
        return ApiErrors.Error(ErrorCode.EmptyPatch, 400, "Request must include 'status' or 'priority'.");
    if (patch.Status is not null && !TicketRules.Statuses.Contains(patch.Status))
        return ApiErrors.Error(ErrorCode.InvalidStatus, 400,
            $"Invalid status. Allowed values: {string.Join(", ", TicketRules.Statuses)}.");
    if (patch.Priority is not null && !TicketRules.Priorities.Contains(patch.Priority))
        return ApiErrors.Error(ErrorCode.InvalidPriority, 400,
            $"Invalid priority. Allowed values: {string.Join(", ", TicketRules.Priorities)}.");

    var ticket = await db.Tickets.FindAsync(id);
    if (ticket is null)
        return ApiErrors.Error(ErrorCode.TicketNotFound, 404, $"Ticket {id} was not found.");

    var oldStatus = ticket.Status;
    var oldPriority = ticket.Priority;
    if (patch.Status is not null) ticket.Status = patch.Status;
    if (patch.Priority is not null) ticket.Priority = patch.Priority;
    await db.SaveChangesAsync();

    var reasons = TicketRules.WebhookReasons(oldStatus, oldPriority, ticket.Status, ticket.Priority);
    // Dispara em segundo plano: a resposta do PATCH não espera o n8n (timeout de 5 s).
    if (reasons.Count > 0)
        _ = NotifyN8nAsync(ticket, reasons);

    return Results.Ok(ticket);
})
    .WithTags("Tickets").WithSummary("Altera status e/ou prioridade. Dispara o webhook do n8n na transição")
    .Produces<Ticket>(StatusCodes.Status200OK)
    .Produces(StatusCodes.Status400BadRequest)
    .Produces(StatusCodes.Status404NotFound);

app.MapGet("/health", async (AppDb db) =>
    await db.Database.CanConnectAsync()
        ? Results.Ok(new { status = "healthy" })
        : Results.Json(new { status = "unhealthy" }, statusCode: 503))
    .WithTags("Sistema").WithSummary("Health check: API acessa o banco");

app.MapGet("/metrics", (IConfiguration config, IWebHostEnvironment env) =>
{
    var path = Path.GetFullPath(Path.Combine(env.ContentRootPath, config["MetricsPath"]!));
    if (!File.Exists(path))
        return ApiErrors.Error(ErrorCode.MetricsUnavailable, 503,
            "Metrics file not found. Run data/etl.py first.");
    return Results.Content(File.ReadAllText(path), "application/json");
})
    .WithTags("Métricas").WithSummary("Devolve o metrics.json gerado pelo ETL")
    .Produces(StatusCodes.Status200OK, contentType: "application/json")
    .Produces(StatusCodes.Status503ServiceUnavailable);

app.Run();

async Task NotifyN8nAsync(Ticket ticket, List<string> reasons)
{
    var log = app.Services.GetRequiredService<ILogger<Program>>();
    var url = app.Configuration["N8n:WebhookUrl"];
    var payload = new
    {
        @event = "ticket.updated",
        reasons,
        ticket,
        sent_at = DateTime.UtcNow
    };
    try
    {
        var client = app.Services.GetRequiredService<IHttpClientFactory>().CreateClient("n8n");
        var res = await client.PostAsJsonAsync(url, payload, snakeOptions);
        if (!res.IsSuccessStatusCode)
            log.LogWarning("n8n respondeu {Status} ao webhook do ticket {Id}", (int)res.StatusCode, ticket.Id);
    }
    catch (Exception ex)
    {
        log.LogWarning(ex, "Falha ao enviar webhook do ticket {Id} para o n8n", ticket.Id);
    }
}
