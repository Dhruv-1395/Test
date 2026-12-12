namespace server.DTOs;

/// <summary>Payload for creating a product.</summary>
public class ProductCreateDto
{
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public int StockQuantity { get; set; }

    public List<int> CategoryIds { get; set; } = new();
}
