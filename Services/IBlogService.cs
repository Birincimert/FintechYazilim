using FintechYazilim.Models;

namespace FintechYazilim.Services;

/// <summary>
/// Blog Service Interface
/// Single Responsibility: Blog business logic operations
/// </summary>
public interface IBlogService
{
    /// <summary>
    /// Get all blogs
    /// </summary>
    Task<IReadOnlyList<Blog>> GetAllBlogsAsync();

    /// <summary>
    /// Get a blog by ID
    /// </summary>
    Task<Blog?> GetBlogByIdAsync(int id);
}
