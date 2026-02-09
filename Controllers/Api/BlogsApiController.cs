using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using FintechYazilim.Models;

namespace FintechYazilim.Controllers.Api;

[Route("api/[controller]")]
[ApiController]
public class BlogsApiController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private readonly ILogger<BlogsApiController> _logger;
    private readonly string _filePath;

    public BlogsApiController(
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<BlogsApiController> logger)
    {
        _environment = environment;
        _configuration = configuration;
        _logger = logger;

        var relativePath = _configuration["DataPaths:Blogs"] ?? "App_Data/blogs.json";
        _filePath = Path.Combine(_environment.ContentRootPath, relativePath);
    }

    private const string AdminSessionKey = "AdminUserId";

    private bool IsAuthenticated()
    {
        return !string.IsNullOrEmpty(HttpContext.Session.GetString(AdminSessionKey));
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            if (!System.IO.File.Exists(_filePath))
            {
                return Ok(new { blogs = new List<Blog>() });
            }

            var json = await System.IO.File.ReadAllTextAsync(_filePath);
            var data = JsonSerializer.Deserialize<BlogsData>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            return Ok(data);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog yazıları yüklenirken hata oluştu");
            return StatusCode(500, new { error = "Blog yazıları yüklenirken hata oluştu" });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            if (!System.IO.File.Exists(_filePath))
            {
                return NotFound();
            }

            var json = await System.IO.File.ReadAllTextAsync(_filePath);
            var data = JsonSerializer.Deserialize<BlogsData>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            var blog = data?.Blogs.FirstOrDefault(b => b.Id == id);
            if (blog == null)
            {
                return NotFound();
            }

            return Ok(blog);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog yazısı yüklenirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "Blog yazısı yüklenirken hata oluştu" });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Blog blog)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            
            blog.Id = data.Blogs.Any() ? data.Blogs.Max(b => b.Id) + 1 : 1;
            blog.Date = DateTime.Now.ToString("yyyy-MM-dd");
            blog.Slug = EnsureUniqueSlug(string.IsNullOrWhiteSpace(blog.Slug) ? blog.Title : blog.Slug, data.Blogs, blog.Id);

            data.Blogs.Add(blog);
            await SaveDataAsync(data);

            _logger.LogInformation("Yeni blog yazısı oluşturuldu: {BlogId} - {BlogTitle}", blog.Id, blog.Title);
            return CreatedAtAction(nameof(GetById), new { id = blog.Id }, blog);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog yazısı oluşturulurken hata oluştu");
            return StatusCode(500, new { error = "Blog yazısı oluşturulurken hata oluştu" });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] Blog blog)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            var existingBlog = data.Blogs.FirstOrDefault(b => b.Id == id);

            if (existingBlog == null)
            {
                return NotFound();
            }

            existingBlog.Title = blog.Title;
            existingBlog.Excerpt = blog.Excerpt;
            existingBlog.Content = blog.Content;
            existingBlog.Category = blog.Category;
            existingBlog.Tags = blog.Tags;
            existingBlog.Author = blog.Author;
            existingBlog.ReadTime = blog.ReadTime;
            existingBlog.Image = blog.Image;
            existingBlog.Slug = EnsureUniqueSlug(string.IsNullOrWhiteSpace(blog.Slug) ? blog.Title : blog.Slug, data.Blogs, id);

            await SaveDataAsync(data);

            _logger.LogInformation("Blog yazısı güncellendi: {BlogId} - {BlogTitle}", id, blog.Title);
            return Ok(existingBlog);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog yazısı güncellenirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "Blog yazısı güncellenirken hata oluştu" });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            var blog = data.Blogs.FirstOrDefault(b => b.Id == id);

            if (blog == null)
            {
                return NotFound();
            }

            data.Blogs.Remove(blog);
            await SaveDataAsync(data);

            _logger.LogInformation("Blog yazısı silindi: {BlogId} - {BlogTitle}", id, blog.Title);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog yazısı silinirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "Blog yazısı silinirken hata oluştu" });
        }
    }

    private async Task<BlogsData> LoadDataAsync()
    {
        try
        {
            if (System.IO.File.Exists(_filePath))
            {
                var json = await System.IO.File.ReadAllTextAsync(_filePath);
                return JsonSerializer.Deserialize<BlogsData>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }) ?? new BlogsData();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog verisi yüklenirken hata oluştu");
        }

        return new BlogsData();
    }

    private async Task SaveDataAsync(BlogsData data)
    {
        try
        {
            var directory = Path.GetDirectoryName(_filePath);
            if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
            {
                Directory.CreateDirectory(directory);
            }

            var json = JsonSerializer.Serialize(data, new JsonSerializerOptions
            {
                WriteIndented = true,
                Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
            });

            await System.IO.File.WriteAllTextAsync(_filePath, json);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Blog verisi kaydedilirken hata oluştu");
            throw;
        }
    }

    private string EnsureUniqueSlug(string source, IEnumerable<Blog> blogs, int blogId)
    {
        var baseSlug = GenerateSlug(source);
        if (string.IsNullOrWhiteSpace(baseSlug))
        {
            baseSlug = blogId.ToString();
        }

        var slug = baseSlug;
        var suffix = 2;

        while (blogs.Any(b => b.Id != blogId && string.Equals(b.Slug, slug, StringComparison.OrdinalIgnoreCase)))
        {
            slug = $"{baseSlug}-{suffix}";
            suffix++;
        }

        return slug;
    }

    private static string GenerateSlug(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        var normalized = value.ToLowerInvariant();
        normalized = System.Text.RegularExpressions.Regex.Replace(normalized, @"[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF\s-]", "");
        normalized = normalized.Replace("ı", "i").Replace("ğ", "g").Replace("ü", "u").Replace("ş", "s").Replace("ö", "o").Replace("ç", "c");
        normalized = System.Text.RegularExpressions.Regex.Replace(normalized, @"\s+", " ").Trim();
        normalized = normalized.Replace(" ", "-");
        normalized = System.Text.RegularExpressions.Regex.Replace(normalized, @"-+", "-");
        return normalized.Trim('-');
    }
}
