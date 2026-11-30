using TeamApi.Contracts;

namespace TeamApi.Services;

/// <summary>Repository boundary providing validated team and member profiles.</summary>
public interface ITeamRepository
{
    TeamOverviewDto GetTeamOverview();
    IReadOnlyList<MemberSummaryDto> ListMembers(Role? role = null);
    MemberDetailDto? GetMemberById(string id);
}
