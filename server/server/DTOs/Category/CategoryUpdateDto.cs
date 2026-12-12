namespace server.DTOs;

/// <summary>Payload for updating a category.</summary>
public class CategoryUpdateDto
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }
}
