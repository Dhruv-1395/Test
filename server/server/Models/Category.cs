using System.ComponentModel.DataAnnotations;

namespace server.Models;

/// <summary>
/// Category aggregate root. Category names are unique.
/// </summary>
public class Category
{
    public int Id { get; set; }

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; }

    public ICollection<ProductCategory> ProductCategories { get; set; }
        = new List<ProductCategory>();
}
