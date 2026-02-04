namespace FintechYazilim.Repositories;

/// <summary>
/// Generic Data Repository Interface
/// Provides abstraction for data access operations
/// </summary>
/// <typeparam name="T">Data entity type</typeparam>
public interface IDataRepository<T> where T : class
{
    /// <summary>
    /// Get data from JSON file by key
    /// </summary>
    /// <param name="key">Configuration key (e.g., "Products", "Blogs", "Jobs")</param>
    /// <returns>Deserialized data or null if not found</returns>
    Task<T?> GetDataAsync(string key);

    /// <summary>
    /// Save data to JSON file by key
    /// </summary>
    /// <param name="data">Data to save</param>
    /// <param name="key">Configuration key (e.g., "Products", "Blogs", "Jobs")</param>
    Task SaveDataAsync(T data, string key);

    /// <summary>
    /// Check if data file exists
    /// </summary>
    /// <param name="key">Configuration key</param>
    /// <returns>True if file exists</returns>
    bool DataExists(string key);
}
