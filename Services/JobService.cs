using FintechYazilim.Models;
using FintechYazilim.Repositories;

namespace FintechYazilim.Services;

/// <summary>
/// Job Service Implementation
/// Single Responsibility: Job/Career business logic only
/// </summary>
public class JobService : IJobService
{
    private readonly IDataRepository<JobsData> _repository;
    private readonly ILogger<JobService> _logger;

    public JobService(
        IDataRepository<JobsData> repository,
        ILogger<JobService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<IReadOnlyList<Job>> GetActiveJobsAsync()
    {
        try
        {
            var data = await _repository.GetDataAsync("Jobs");

            if (data?.Jobs == null)
            {
                _logger.LogWarning("No jobs found or jobs data is null");
                return Array.Empty<Job>();
            }

            var activeJobs = data.Jobs
                .Where(j => j.IsActive)
                .ToList()
                .AsReadOnly();

            _logger.LogInformation("Loaded {Count} active jobs", activeJobs.Count);
            return activeJobs;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading active jobs");
            return Array.Empty<Job>();
        }
    }

    public async Task<Job?> GetJobByIdAsync(int id)
    {
        try
        {
            var jobs = await GetActiveJobsAsync();
            var job = jobs.FirstOrDefault(j => j.Id == id);

            if (job == null)
            {
                _logger.LogWarning("Job not found with ID: {Id}", id);
            }

            return job;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting job by ID: {Id}", id);
            return null;
        }
    }

    public async Task<IReadOnlyList<Job>> GetJobsByCategoryAsync(string category)
    {
        if (string.IsNullOrWhiteSpace(category))
        {
            _logger.LogWarning("GetJobsByCategoryAsync called with empty category");
            return Array.Empty<Job>();
        }

        try
        {
            var jobs = await GetActiveJobsAsync();
            var filteredJobs = jobs
                .Where(j => string.Equals(j.Category, category, StringComparison.OrdinalIgnoreCase))
                .ToList()
                .AsReadOnly();

            _logger.LogInformation("Found {Count} jobs in category: {Category}", filteredJobs.Count, category);
            return filteredJobs;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting jobs by category: {Category}", category);
            return Array.Empty<Job>();
        }
    }
}
