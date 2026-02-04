using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using FintechYazilim.Models;

namespace FintechYazilim.Controllers.Api;

[Route("api/[controller]")]
[ApiController]
public class JobsApiController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private readonly ILogger<JobsApiController> _logger;
    private readonly string _filePath;

    public JobsApiController(
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<JobsApiController> logger)
    {
        _environment = environment;
        _configuration = configuration;
        _logger = logger;

        var relativePath = _configuration["DataPaths:Jobs"] ?? "App_Data/jobs.json";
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
                return Ok(new { jobs = new List<Job>() });
            }

            var json = await System.IO.File.ReadAllTextAsync(_filePath);
            var data = JsonSerializer.Deserialize<JobsData>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            return Ok(data);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İş ilanları yüklenirken hata oluştu");
            return StatusCode(500, new { error = "İş ilanları yüklenirken hata oluştu" });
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
            var data = JsonSerializer.Deserialize<JobsData>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            var job = data?.Jobs.FirstOrDefault(j => j.Id == id);
            if (job == null)
            {
                return NotFound();
            }

            return Ok(job);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İş ilanı yüklenirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "İş ilanı yüklenirken hata oluştu" });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Job job)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            
            job.Id = data.Jobs.Any() ? data.Jobs.Max(j => j.Id) + 1 : 1;
            job.CreatedDate = DateTime.Now.ToString("yyyy-MM-dd");
            job.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd");

            data.Jobs.Add(job);
            await SaveDataAsync(data);

            _logger.LogInformation("Yeni iş ilanı oluşturuldu: {JobId} - {JobTitle}", job.Id, job.Title);
            return CreatedAtAction(nameof(GetById), new { id = job.Id }, job);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İş ilanı oluşturulurken hata oluştu");
            return StatusCode(500, new { error = "İş ilanı oluşturulurken hata oluştu" });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] Job job)
    {
        if (!IsAuthenticated())
        {
            return Unauthorized();
        }

        try
        {
            var data = await LoadDataAsync();
            var existingJob = data.Jobs.FirstOrDefault(j => j.Id == id);

            if (existingJob == null)
            {
                return NotFound();
            }

            existingJob.Title = job.Title;
            existingJob.Description = job.Description;
            existingJob.Overview = job.Overview;
            existingJob.Responsibilities = job.Responsibilities;
            existingJob.Category = job.Category;
            existingJob.CategoryLabel = job.CategoryLabel;
            existingJob.Location = job.Location;
            existingJob.JobType = job.JobType;
            existingJob.Badge = job.Badge;
            existingJob.Icon = job.Icon;
            existingJob.Requirements = job.Requirements;
            existingJob.IsActive = job.IsActive;
            existingJob.UpdatedDate = DateTime.Now.ToString("yyyy-MM-dd");

            await SaveDataAsync(data);

            _logger.LogInformation("İş ilanı güncellendi: {JobId} - {JobTitle}", id, job.Title);
            return Ok(existingJob);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İş ilanı güncellenirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "İş ilanı güncellenirken hata oluştu" });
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
            var job = data.Jobs.FirstOrDefault(j => j.Id == id);

            if (job == null)
            {
                return NotFound();
            }

            data.Jobs.Remove(job);
            await SaveDataAsync(data);

            _logger.LogInformation("İş ilanı silindi: {JobId} - {JobTitle}", id, job.Title);
            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İş ilanı silinirken hata oluştu: {Id}", id);
            return StatusCode(500, new { error = "İş ilanı silinirken hata oluştu" });
        }
    }

    private async Task<JobsData> LoadDataAsync()
    {
        try
        {
            if (System.IO.File.Exists(_filePath))
            {
                var json = await System.IO.File.ReadAllTextAsync(_filePath);
                return JsonSerializer.Deserialize<JobsData>(json, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                }) ?? new JobsData();
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "İş ilanı verisi yüklenirken hata oluştu");
        }

        return new JobsData();
    }

    private async Task SaveDataAsync(JobsData data)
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
            _logger.LogError(ex, "İş ilanı verisi kaydedilirken hata oluştu");
            throw;
        }
    }
}
