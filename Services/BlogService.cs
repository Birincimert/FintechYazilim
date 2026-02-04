using FintechYazilim.Models;
using FintechYazilim.Repositories;

namespace FintechYazilim.Services;

/// <summary>
/// Blog Service Implementation
/// Single Responsibility: Blog business logic only
/// </summary>
public class BlogService : IBlogService
{
    private readonly IDataRepository<BlogsData> _repository;
    private readonly ILogger<BlogService> _logger;

    public BlogService(
        IDataRepository<BlogsData> repository,
        ILogger<BlogService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<IReadOnlyList<Blog>> GetAllBlogsAsync()
    {
        try
        {
            var data = await _repository.GetDataAsync("Blogs");

            if (data?.Blogs == null)
            {
                _logger.LogWarning("No blogs found or blogs data is null");
                return Array.Empty<Blog>();
            }

            var blogs = data.Blogs.AsReadOnly();
            _logger.LogInformation("Loaded {Count} blogs", blogs.Count);
            return blogs;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error loading blogs");
            return Array.Empty<Blog>();
        }
    }

    public async Task<Blog?> GetBlogByIdAsync(int id)
    {
        try
        {
            var blogs = await GetAllBlogsAsync();
            var blog = blogs.FirstOrDefault(b => b.Id == id);

            if (blog == null)
            {
                _logger.LogWarning("Blog not found with ID: {Id}", id);
            }

            return blog;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting blog by ID: {Id}", id);
            return null;
        }
    }
}
