using Microsoft.AspNetCore.Html;

namespace FintechYazilim.Views.Shared.Components.NavbarCategories;

/// <summary>
/// Helper class for loading Phosphor SVG icons
/// </summary>
public static class PhosphorIconHelper
{
    private static readonly string IconsBasePath = Path.Combine(
        Directory.GetCurrentDirectory(), 
        "wwwroot", 
        "icons", 
        "phosphor"
    );

    /// <summary>
    /// Loads SVG icon content from Phosphor icon library
    /// </summary>
    public static IHtmlContent GetPhosphorIcon(string iconName, string defaultIcon = "chart-line")
    {
        try
        {
            // Validate icon name to prevent path traversal
            if (string.IsNullOrWhiteSpace(iconName))
                iconName = defaultIcon;

            iconName = System.IO.Path.GetFileNameWithoutExtension(iconName);

            if (!IsValidIconName(iconName))
                iconName = defaultIcon;

            var iconPath = Path.Combine(IconsBasePath, $"{iconName}.svg");

            if (!File.Exists(iconPath))
                iconPath = Path.Combine(IconsBasePath, $"{defaultIcon}.svg");

            if (File.Exists(iconPath))
            {
                var svgContent = File.ReadAllText(iconPath);
                return new HtmlString(svgContent);
            }

            return new HtmlString($"<!-- Icon not found: {iconName} -->");
        }
        catch (Exception)
        {
            return new HtmlString("<!-- Error loading icon -->");
        }
    }

    private static bool IsValidIconName(string iconName)
    {
        // Only allow alphanumeric characters and hyphens
        return !string.IsNullOrEmpty(iconName) && 
               System.Text.RegularExpressions.Regex.IsMatch(iconName, @"^[a-z0-9\-]+$");
    }
}
