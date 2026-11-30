using System.Text.Json;
using System.Text.Json.Serialization;

namespace TeamApi.Contracts;

[JsonConverter(typeof(JsonStringEnumConverter<Role>))]
public enum Role
{
    PM,
    BA,
    FE,
    BE
}

public sealed record TeamOverviewDto(
    string Name,
    string Slogan,
    string Description,
    string CtaLabel,
    string CtaHref,
    string ContactEmail,
    string? GithubUrl,
    IReadOnlyList<string>? Highlights
);

public sealed record ExperienceItemDto(
    string Company,
    string Position,
    string Period,
    string Summary
);

public sealed record FeaturedProjectDto(
    string Name,
    string Role,
    string Description,
    IReadOnlyList<string> TechStack,
    string? Url
);

public sealed record ContactLinksDto(
    string Email,
    string? Github,
    string? Linkedin
);

public sealed record MemberSummaryDto(
    string Id,
    string Name,
    Role Role,
    string Title,
    string AvatarUrl,
    string ShortBio,
    IReadOnlyList<string> Skills
);

public sealed record MemberDetailDto(
    string Id,
    string Name,
    Role Role,
    string Title,
    string AvatarUrl,
    string ShortBio,
    IReadOnlyList<string> Skills,
    IReadOnlyList<ExperienceItemDto> Experience,
    IReadOnlyList<FeaturedProjectDto> FeaturedProjects,
    ContactLinksDto Links
)
{
    /// <summary>Project full member profile to card summary payload.</summary>
    public MemberSummaryDto ToSummary() => new(
        Id,
        Name,
        Role,
        Title,
        AvatarUrl,
        ShortBio,
        Skills
    );
}

public sealed record TeamSeedDataDto(
    TeamOverviewDto Team,
    IReadOnlyList<MemberDetailDto> Members
);

public sealed record TeamResponseDto(TeamOverviewDto Team);

public sealed record MembersListResponseDto(
    IReadOnlyList<MemberSummaryDto> Members,
    int Total
);

public sealed record MemberDetailResponseDto(MemberDetailDto Member);

public sealed record HealthResponseDto(string Status, string Timestamp);

public sealed record ApiErrorDetailDto(string Code, string Message);

public sealed record ApiErrorPayloadDto(ApiErrorDetailDto Error);

public static class TeamJsonOptions
{
    public static readonly JsonSerializerOptions Default = new(JsonSerializerDefaults.Web)
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };
}
