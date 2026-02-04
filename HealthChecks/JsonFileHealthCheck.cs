using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace FintechYazilim.HealthChecks;

/// <summary>
/// Health check for JSON data files
/// </summary>
public class JsonFileHealthCheck : IHealthCheck
{
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private readonly ILogger<JsonFileHealthCheck> _logger;

    public JsonFileHealthCheck(
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<JsonFileHealthCheck> logger)
    {
        _environment = environment;
        _configuration = configuration;
        _logger = logger;
    }

    public Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var dataPath = Path.Combine(_environment.ContentRootPath, "App_Data");
            
            if (!Directory.Exists(dataPath))
            {
                _logger.LogError("App_Data directory not found");
                return Task.FromResult(
                    HealthCheckResult.Unhealthy("App_Data directory not found"));
            }

            // Check critical JSON files
            var criticalFiles = new[]
            {
                "admin-users.json",
                "products.json",
                "blogs.json",
                "jobs.json"
            };

            var missingFiles = new List<string>();
            var corruptedFiles = new List<string>();

            foreach (var file in criticalFiles)
            {
                var filePath = Path.Combine(dataPath, file);
                
                if (!File.Exists(filePath))
                {
                    missingFiles.Add(file);
                    continue;
                }

                // Try to read and validate JSON
                try
                {
                    var content = File.ReadAllText(filePath);
                    System.Text.Json.JsonDocument.Parse(content);
                }
                catch
                {
                    corruptedFiles.Add(file);
                }
            }

            if (missingFiles.Any() || corruptedFiles.Any())
            {
                var message = string.Empty;
                if (missingFiles.Any())
                    message += $"Missing files: {string.Join(", ", missingFiles)}. ";
                if (corruptedFiles.Any())
                    message += $"Corrupted files: {string.Join(", ", corruptedFiles)}.";

                _logger.LogWarning("JSON file health check failed: {Message}", message);
                
                return Task.FromResult(
                    HealthCheckResult.Degraded(message));
            }

            return Task.FromResult(
                HealthCheckResult.Healthy("All JSON files are accessible and valid"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error checking JSON files health");
            return Task.FromResult(
                HealthCheckResult.Unhealthy("Error checking JSON files", ex));
        }
    }
}
