using System.Net.Mail;
using System.Text.Json;
using TeamApi.Contracts;

namespace TeamApi.Services;

/// <summary>Loads and validates team seed data from disk against the shared contract.</summary>
public sealed class TeamRepository : ITeamRepository
{
    private readonly TeamSeedDataDto _seed;

    public TeamRepository(TeamSeedDataDto seed)
    {
        ValidateSeed(seed);
        _seed = seed;
    }

    public static TeamRepository FromFile(string filePath)
    {
        if (!File.Exists(filePath))
        {
            throw new FileNotFoundException($"Team seed file not found at '{filePath}'.", filePath);
        }

        var json = File.ReadAllText(filePath);
        var parsed = JsonSerializer.Deserialize<TeamSeedDataDto>(json, TeamJsonOptions.Default)
            ?? throw new InvalidDataException("Team seed JSON deserialized to null.");

        return new TeamRepository(parsed);
    }

    public static string ResolveDefaultSeedPath(string contentRootPath)
    {
        var envPath = Environment.GetEnvironmentVariable("TEAM_SEED_PATH");
        if (!string.IsNullOrWhiteSpace(envPath))
        {
            return envPath;
        }

        foreach (var startDir in new[] { contentRootPath, AppContext.BaseDirectory })
        {
            var dir = new DirectoryInfo(startDir);
            while (dir is not null)
            {
                var candidate = Path.Combine(dir.FullName, "data", "team-seed.json");
                if (File.Exists(candidate))
                {
                    return candidate;
                }
                dir = dir.Parent;
            }
        }

        return Path.GetFullPath(Path.Combine(contentRootPath, "data", "team-seed.json"));
    }

    public TeamOverviewDto GetTeamOverview() => _seed.Team;

    public IReadOnlyList<MemberSummaryDto> ListMembers(Role? role = null)
    {
        var query = role.HasValue
            ? _seed.Members.Where(m => m.Role == role.Value)
            : _seed.Members;

        return query.Select(m => m.ToSummary()).ToList();
    }

    public MemberDetailDto? GetMemberById(string id)
    {
        return _seed.Members.FirstOrDefault(
            m => string.Equals(m.Id, id, StringComparison.Ordinal)
        );
    }

    private static void ValidateSeed(TeamSeedDataDto seed)
    {
        if (string.IsNullOrWhiteSpace(seed.Team.Name) ||
            string.IsNullOrWhiteSpace(seed.Team.Slogan) ||
            string.IsNullOrWhiteSpace(seed.Team.Description))
        {
            throw new InvalidDataException("Team overview fields (Name, Slogan, Description) are required.");
        }

        if (!IsValidEmail(seed.Team.ContactEmail))
        {
            throw new InvalidDataException($"Invalid team contact email '{seed.Team.ContactEmail}'.");
        }

        if (seed.Members.Count == 0)
        {
            throw new InvalidDataException("Team seed must include at least one member.");
        }

        var ids = new HashSet<string>(StringComparer.Ordinal);
        foreach (var member in seed.Members)
        {
            if (string.IsNullOrWhiteSpace(member.Id) || !ids.Add(member.Id))
            {
                throw new InvalidDataException($"Duplicate or empty member id '{member.Id}'.");
            }

            if (string.IsNullOrWhiteSpace(member.Name) ||
                string.IsNullOrWhiteSpace(member.Title) ||
                string.IsNullOrWhiteSpace(member.ShortBio) ||
                string.IsNullOrWhiteSpace(member.AvatarUrl) ||
                member.Skills.Count == 0 ||
                member.Experience.Count == 0 ||
                member.FeaturedProjects.Count == 0)
            {
                throw new InvalidDataException($"Member '{member.Id}' is missing required profile fields.");
            }

            if (!IsValidEmail(member.Links.Email))
            {
                throw new InvalidDataException($"Member '{member.Id}' has invalid contact email '{member.Links.Email}'.");
            }
        }
    }

    private static bool IsValidEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
        {
            return false;
        }

        try
        {
            var addr = new MailAddress(email);
            return string.Equals(addr.Address, email, StringComparison.OrdinalIgnoreCase);
        }
        catch (FormatException)
        {
            return false;
        }
    }
}
