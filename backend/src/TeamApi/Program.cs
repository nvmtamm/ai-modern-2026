using TeamApi.Contracts;
using TeamApi.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = TeamJsonOptions.Default.PropertyNamingPolicy;
    options.SerializerOptions.DefaultIgnoreCondition = TeamJsonOptions.Default.DefaultIgnoreCondition;
});

builder.Services.AddSingleton<ITeamRepository>(_ =>
{
    var seedPath = TeamRepository.ResolveDefaultSeedPath(builder.Environment.ContentRootPath);
    return TeamRepository.FromFile(seedPath);
});

var allowedOrigins = ResolveAllowedCorsOrigins(builder.Configuration);
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseExceptionHandler(exceptionApp =>
{
    exceptionApp.Run(async context =>
    {
        context.Response.StatusCode = StatusCodes.Status500InternalServerError;
        await context.Response.WriteAsJsonAsync(
            new ApiErrorPayloadDto(new ApiErrorDetailDto("INTERNAL_ERROR", "An unexpected internal error occurred.")),
            TeamJsonOptions.Default);
    });
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();

app.MapGet("/health", () =>
    Results.Ok(new HealthResponseDto("ok", DateTimeOffset.UtcNow.ToString("O"))))
    .Produces<HealthResponseDto>(StatusCodes.Status200OK);

app.MapGet("/api/team", (ITeamRepository repository) =>
    Results.Ok(new TeamResponseDto(repository.GetTeamOverview())))
    .Produces<TeamResponseDto>(StatusCodes.Status200OK);

app.MapGet("/api/members", (ITeamRepository repository, string? role) =>
{
    Role? parsedFilter = null;
    if (role is not null)
    {
        if (!TryParseStrictRole(role, out var parsedRole))
        {
            return Results.BadRequest(new ApiErrorPayloadDto(
                new ApiErrorDetailDto("INVALID_ROLE", $"Invalid role '{role}'. Allowed values: PM, BA, FE, BE.")));
        }

        parsedFilter = parsedRole;
    }

    var members = repository.ListMembers(parsedFilter);
    return Results.Ok(new MembersListResponseDto(members, members.Count));
})
.Produces<MembersListResponseDto>(StatusCodes.Status200OK)
.Produces<ApiErrorPayloadDto>(StatusCodes.Status400BadRequest);

app.MapGet("/api/members/{id}", (string id, ITeamRepository repository) =>
{
    var member = repository.GetMemberById(id);
    if (member is null)
    {
        return Results.NotFound(new ApiErrorPayloadDto(
            new ApiErrorDetailDto("MEMBER_NOT_FOUND", $"Team member '{id}' was not found.")));
    }

    return Results.Ok(new MemberDetailResponseDto(member));
})
.Produces<MemberDetailResponseDto>(StatusCodes.Status200OK)
.Produces<ApiErrorPayloadDto>(StatusCodes.Status404NotFound);

app.Run();

static string[] ResolveAllowedCorsOrigins(IConfiguration configuration)
{
    string[] defaultOrigins =
    [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
    ];

    var extraRaw = configuration["CORS_ALLOWED_ORIGINS"]
        ?? Environment.GetEnvironmentVariable("CORS_ALLOWED_ORIGINS");

    var extraOrigins = string.IsNullOrWhiteSpace(extraRaw)
        ? []
        : extraRaw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    return defaultOrigins
        .Concat(extraOrigins)
        .Select(origin => origin.TrimEnd('/'))
        .Where(origin => !string.IsNullOrWhiteSpace(origin))
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .ToArray();
}

static bool TryParseStrictRole(string rawRole, out Role parsedRole)
{
    if (Enum.TryParse<Role>(rawRole, ignoreCase: false, out parsedRole) &&
        Enum.IsDefined(parsedRole) &&
        string.Equals(parsedRole.ToString(), rawRole, StringComparison.Ordinal))
    {
        return true;
    }

    parsedRole = default;
    return false;
}

public partial class Program;
