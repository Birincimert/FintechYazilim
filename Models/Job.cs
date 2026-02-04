using System.Text.Json.Serialization;

namespace FintechYazilim.Models;

public class Job
{
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [JsonPropertyName("title")]
    public string Title { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("overview")]
    public string Overview { get; set; } = string.Empty;

    [JsonPropertyName("responsibilities")]
    public List<string> Responsibilities { get; set; } = new();

    [JsonPropertyName("category")]
    public string Category { get; set; } = string.Empty;

    [JsonPropertyName("categoryLabel")]
    public string CategoryLabel { get; set; } = string.Empty;

    [JsonPropertyName("location")]
    public string Location { get; set; } = string.Empty;

    [JsonPropertyName("jobType")]
    public string JobType { get; set; } = string.Empty;

    [JsonPropertyName("badge")]
    public string Badge { get; set; } = string.Empty;

    [JsonPropertyName("icon")]
    public string Icon { get; set; } = string.Empty;

    [JsonPropertyName("requirements")]
    public List<string> Requirements { get; set; } = new();

    [JsonPropertyName("createdDate")]
    public string CreatedDate { get; set; } = string.Empty;

    [JsonPropertyName("updatedDate")]
    public string UpdatedDate { get; set; } = string.Empty;

    [JsonPropertyName("isActive")]
    public bool IsActive { get; set; } = true;

    [JsonPropertyName("postedBy")]
    public string PostedBy { get; set; } = string.Empty;
}

public class JobsData
{
    [JsonPropertyName("jobs")]
    public List<Job> Jobs { get; set; } = new();
}
