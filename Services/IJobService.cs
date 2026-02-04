using FintechYazilim.Models;

namespace FintechYazilim.Services;

/// <summary>
/// Job Service Interface
/// Single Responsibility: Job/Career business logic operations
/// </summary>
public interface IJobService
{
    /// <summary>
    /// Get all active jobs
    /// </summary>
    Task<IReadOnlyList<Job>> GetActiveJobsAsync();

    /// <summary>
    /// Get a job by ID
    /// </summary>
    Task<Job?> GetJobByIdAsync(int id);

    /// <summary>
    /// Get jobs by category
    /// </summary>
    Task<IReadOnlyList<Job>> GetJobsByCategoryAsync(string category);
}
