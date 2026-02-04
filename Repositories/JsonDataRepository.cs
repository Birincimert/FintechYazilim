using System.Text.Json;

namespace FintechYazilim.Repositories;

/// <summary>
/// JSON-based Data Repository Implementation
/// Handles reading and deserializing JSON files from App_Data
/// Single Responsibility: JSON file operations only
/// </summary>
/// <typeparam name="T">Data entity type</typeparam>
public class JsonDataRepository<T> : IDataRepository<T> where T : class
{
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<JsonDataRepository<T>> _logger;
    private readonly JsonSerializerOptions _jsonOptions;

    public JsonDataRepository(
        IConfiguration configuration,
        IWebHostEnvironment environment,
        ILogger<JsonDataRepository<T>> logger)
    {
        _configuration = configuration;
        _environment = environment;
        _logger = logger;
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true,
            WriteIndented = true
        };
    }

    public async Task<T?> GetDataAsync(string key)
    {
        try
        {
            var filePath = GetFilePath(key);

            if (!File.Exists(filePath))
            {
                _logger.LogWarning("Data file not found for key: {Key} at path: {Path}", key, filePath);
                return null;
            }

            var json = await File.ReadAllTextAsync(filePath);
            var data = JsonSerializer.Deserialize<T>(json, _jsonOptions);

            _logger.LogDebug("Successfully loaded data for key: {Key}", key);
            return data;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading data for key: {Key}", key);
            return null;
        }
    }

    public async Task SaveDataAsync(T data, string key)
    {
        try
        {
            var filePath = GetFilePath(key);
            
            // Ensure directory exists
            var directory = Path.GetDirectoryName(filePath);
            if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
            {
                Directory.CreateDirectory(directory);
            }

            var json = JsonSerializer.Serialize(data, _jsonOptions);
            await File.WriteAllTextAsync(filePath, json);

            _logger.LogInformation("Successfully saved data for key: {Key}", key);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error saving data for key: {Key}", key);
            throw;
        }
    }

    public bool DataExists(string key)
    {
        var filePath = GetFilePath(key);
        return File.Exists(filePath);
    }

    private string GetFilePath(string key)
    {
        var relativePath = _configuration[$"DataPaths:{key}"] 
            ?? $"App_Data/{key.ToLower()}.json";
        
        return Path.Combine(_environment.ContentRootPath, relativePath);
    }
}
