using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Hosting;
using TeamApi.Contracts;
using Xunit;

namespace TeamApi.Tests;

public sealed class TeamApiEndpointTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public TeamApiEndpointTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetHealth_ReturnsOkWithStatusAndTimestamp()
    {
        var response = await _client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var rawJson = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(rawJson);
        Assert.True(doc.RootElement.TryGetProperty("status", out var statusProp));
        Assert.Equal("ok", statusProp.GetString());
        Assert.True(doc.RootElement.TryGetProperty("timestamp", out var timestampProp));
        Assert.False(string.IsNullOrWhiteSpace(timestampProp.GetString()));

        var payload = JsonSerializer.Deserialize<HealthResponseDto>(rawJson, TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Equal("ok", payload.Status);
        Assert.True(DateTimeOffset.TryParse(payload.Timestamp, out _));
    }

    [Fact]
    public async Task GetTeam_ReturnsOkWithTeamOverviewAndContactEmail()
    {
        var response = await _client.GetAsync("/api/team");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var rawJson = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(rawJson);
        Assert.True(doc.RootElement.TryGetProperty("team", out var teamProp));
        Assert.True(teamProp.TryGetProperty("contactEmail", out var emailProp));
        Assert.Equal("nvmtamm@gmail.com", emailProp.GetString());

        var payload = JsonSerializer.Deserialize<TeamResponseDto>(rawJson, TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Contains("Team VETERAN", payload.Team.Name);
        Assert.Equal("nvmtamm@gmail.com", payload.Team.ContactEmail);
        Assert.False(string.IsNullOrWhiteSpace(payload.Team.Slogan));
        Assert.False(string.IsNullOrWhiteSpace(payload.Team.Description));
        Assert.False(string.IsNullOrWhiteSpace(payload.Team.CtaLabel));
        Assert.False(string.IsNullOrWhiteSpace(payload.Team.CtaHref));
    }

    [Fact]
    public async Task GetMembers_WithoutRole_ReturnsAllFourRoles()
    {
        var response = await _client.GetAsync("/api/members");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<MembersListResponseDto>(TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Equal(4, payload.Total);
        Assert.Equal(4, payload.Members.Count);
        Assert.Equal(
            new[] { Role.PM, Role.BA, Role.FE, Role.BE }.OrderBy(r => r),
            payload.Members.Select(m => m.Role).OrderBy(r => r)
        );
    }

    [Theory]
    [InlineData("PM", Role.PM, "nguyen-van-minh-tam")]
    [InlineData("BA", Role.BA, "nguyen-le-ky-thu")]
    [InlineData("FE", Role.FE, "nguyen-ngoc-anh")]
    [InlineData("BE", Role.BE, "ngo-thi-kim-ngan")]
    public async Task GetMembers_WithValidRole_ReturnsMatchingRoleAndTotalOne(
        string roleQuery,
        Role expectedRole,
        string expectedId)
    {
        var response = await _client.GetAsync($"/api/members?role={roleQuery}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<MembersListResponseDto>(TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Equal(1, payload.Total);
        var member = Assert.Single(payload.Members);
        Assert.Equal(expectedRole, member.Role);
        Assert.Equal(expectedId, member.Id);
    }

    [Theory]
    [InlineData("INVALID")]
    [InlineData("pm")]
    [InlineData("0")]
    [InlineData("")]
    public async Task GetMembers_WithInvalidRole_ReturnsBadRequestWithInvalidRoleError(string invalidRole)
    {
        var response = await _client.GetAsync($"/api/members?role={Uri.EscapeDataString(invalidRole)}");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<ApiErrorPayloadDto>(TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Equal("INVALID_ROLE", payload.Error.Code);
        Assert.False(string.IsNullOrWhiteSpace(payload.Error.Message));
    }

    [Fact]
    public async Task GetMemberById_ExistingMember_ReturnsOkWithFullDetail()
    {
        var response = await _client.GetAsync("/api/members/nguyen-van-minh-tam");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var rawJson = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(rawJson);
        Assert.True(doc.RootElement.TryGetProperty("member", out var memberProp));
        Assert.True(memberProp.TryGetProperty("role", out var roleProp));
        Assert.Equal("PM", roleProp.GetString());
        Assert.True(memberProp.TryGetProperty("experience", out _));
        Assert.True(memberProp.TryGetProperty("featuredProjects", out _));
        Assert.True(memberProp.TryGetProperty("links", out var linksProp));
        Assert.True(linksProp.TryGetProperty("email", out var emailProp));
        Assert.Equal("nvmtamm@gmail.com", emailProp.GetString());
        Assert.False(linksProp.TryGetProperty("linkedin", out _));

        var payload = JsonSerializer.Deserialize<MemberDetailResponseDto>(rawJson, TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Equal("nguyen-van-minh-tam", payload.Member.Id);
        Assert.Equal(Role.PM, payload.Member.Role);
        Assert.NotEmpty(payload.Member.Experience);
        Assert.NotEmpty(payload.Member.FeaturedProjects);
        Assert.Equal("nvmtamm@gmail.com", payload.Member.Links.Email);
    }

    [Fact]
    public async Task GetMemberById_UnknownId_ReturnsNotFoundWithMemberNotFoundError()
    {
        var response = await _client.GetAsync("/api/members/unknown-id");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<ApiErrorPayloadDto>(TeamJsonOptions.Default);
        Assert.NotNull(payload);
        Assert.Equal("MEMBER_NOT_FOUND", payload.Error.Code);
        Assert.False(string.IsNullOrWhiteSpace(payload.Error.Message));
    }

    [Fact]
    public async Task CorsHeaders_AllowConfiguredLocalhostOrigin()
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/team");
        request.Headers.Add("Origin", "http://localhost:5173");

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.TryGetValues("Access-Control-Allow-Origin", out var values));
        Assert.Contains("http://localhost:5173", values);
    }

    [Fact]
    public async Task CorsHeaders_DenyUnlistedOriginAndAllowEnvConfiguredOrigins()
    {
        using var customFactory = _factory.WithWebHostBuilder(builder =>
        {
            builder.UseSetting("CORS_ALLOWED_ORIGINS", "https://team.veteran.dev, https://preview.veteran.dev/");
        });
        using var customClient = customFactory.CreateClient();

        using var allowedRequest = new HttpRequestMessage(HttpMethod.Get, "/api/team");
        allowedRequest.Headers.Add("Origin", "https://preview.veteran.dev");
        var allowedResponse = await customClient.SendAsync(allowedRequest);
        Assert.Equal(HttpStatusCode.OK, allowedResponse.StatusCode);
        Assert.True(allowedResponse.Headers.TryGetValues("Access-Control-Allow-Origin", out var allowedValues));
        Assert.Contains("https://preview.veteran.dev", allowedValues);

        using var deniedRequest = new HttpRequestMessage(HttpMethod.Get, "/api/team");
        deniedRequest.Headers.Add("Origin", "https://untrusted.example.com");
        var deniedResponse = await customClient.SendAsync(deniedRequest);
        Assert.Equal(HttpStatusCode.OK, deniedResponse.StatusCode);
        Assert.False(deniedResponse.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task Swagger_InDevelopment_ServesOpenApiDocument()
    {
        using var devFactory = _factory.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(Environments.Development);
        });
        using var devClient = devFactory.CreateClient();

        var response = await devClient.GetAsync("/swagger/v1/swagger.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var json = await response.Content.ReadAsStringAsync();
        Assert.Contains("/health", json);
        Assert.Contains("/api/team", json);
        Assert.Contains("/api/members", json);
        Assert.Contains("/api/members/{id}", json);
    }
}
