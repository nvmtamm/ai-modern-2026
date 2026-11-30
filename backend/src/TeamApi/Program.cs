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

var app = builder.Build();
app.Run();

public partial class Program;
