namespace server.DTOs;

/// <summary>Category returned to clients.</summary>
public class CategoryResponseDto
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; }

    /// <summary>Number of products assigned to this category.</summary>
    public int ProductCount { get; set; }
}
