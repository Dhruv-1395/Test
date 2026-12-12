namespace server.DTOs;

/// <summary>Payload for creating a category.</summary>
public class CategoryCreateDto
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }
}
