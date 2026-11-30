using System.Text.Json;
using TeamApi.Contracts;
using TeamApi.Services;
using Xunit;

namespace TeamApi.Tests;

public sealed class ContractTests
{
    private static string SeedPath =>
        TeamRepository.ResolveDefaultSeedPath(Directory.GetCurrentDirectory());

    [Fact]
    public void SeedData_ValidatesAllFourRolesAndContactEmail()
    {
        var repo = TeamRepository.FromFile(SeedPath);
        var team = repo.GetTeamOverview();

        Assert.Contains("Team VETERAN", team.Name);
        Assert.Equal("nvmtamm@gmail.com", team.ContactEmail);

        var members = repo.ListMembers();
        Assert.Equal(4, members.Count);
        Assert.Equal(
            new[] { Role.PM, Role.BA, Role.FE, Role.BE }.OrderBy(r => r),
            members.Select(m => m.Role).OrderBy(r => r)
        );

        foreach (var summary in members)
        {
            var detail = repo.GetMemberById(summary.Id);
            Assert.NotNull(detail);
            Assert.Equal("nvmtamm@gmail.com", detail.Links.Email);
            Assert.NotEmpty(detail.Experience);
            Assert.NotEmpty(detail.FeaturedProjects);
        }
    }

    [Theory]
    [InlineData(Role.PM, "nguyen-van-minh-tam")]
    [InlineData(Role.BA, "nguyen-le-ky-thu")]
    [InlineData(Role.FE, "nguyen-ngoc-anh")]
    [InlineData(Role.BE, "ngo-thi-kim-ngan")]
    public void ListMembers_FiltersExactRoleAndResolvesDetail(Role role, string expectedId)
    {
        var repo = TeamRepository.FromFile(SeedPath);

        var filtered = repo.ListMembers(role);
        Assert.Single(filtered);
        Assert.Equal(expectedId, filtered[0].Id);
        Assert.Null(repo.GetMemberById("non-existent-member"));
    }

    [Fact]
    public void Repository_RejectsInvalidContactEmail()
    {
        var repo = TeamRepository.FromFile(SeedPath);
        var validTeam = repo.GetTeamOverview();
        var validMember = repo.GetMemberById("nguyen-van-minh-tam")!;

        var invalidSeed = new TeamSeedDataDto(
            validTeam with { ContactEmail = "not-an-email" },
            new[] { validMember }
        );

        Assert.Throws<InvalidDataException>(() => new TeamRepository(invalidSeed));
    }

    [Fact]
    public void ApiErrorPayload_SerializesCamelCaseEnumCode()
    {
        var payload = new ApiErrorPayloadDto(new ApiErrorDetailDto("INVALID_ROLE", "Bad role"));
        var json = JsonSerializer.Serialize(payload, TeamJsonOptions.Default);

        Assert.Contains("\"code\":\"INVALID_ROLE\"", json);
        Assert.Contains("\"message\":\"Bad role\"", json);
    }
}
