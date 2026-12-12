namespace server.Models;

/// <summary>
/// Explicit many-to-many junction between <see cref="Product"/> and <see cref="Category"/>.
/// </summary>
public class ProductCategory
{
    public int ProductId { get; set; }

    public Product Product { get; set; } = null!;

    public int CategoryId { get; set; }

    public Category Category { get; set; } = null!;
}
