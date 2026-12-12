namespace server.DTOs;

/// <summary>Payload for updating an existing product.</summary>
public class ProductUpdateDto
{
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public int StockQuantity { get; set; }

    public List<int> CategoryIds { get; set; } = new();
}
