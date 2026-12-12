namespace server.DTOs;

/// <summary>
/// Server-side query parameters for products. All values bind from the query string.
/// </summary>
public class ProductQueryDto
{
    public int PageNumber { get; set; } = 1;

    public int PageSize { get; set; } = 10;

    /// <summary>Case-insensitive search across name and description.</summary>
    public string? Search { get; set; }

    /// <summary>Only products assigned to this category.</summary>
    public int? CategoryId { get; set; }

    public decimal? MinPrice { get; set; }

    public decimal? MaxPrice { get; set; }

    /// <summary>true = in stock, false = out of stock, null = no stock filter.</summary>
    public bool? InStock { get; set; }

    /// <summary>name | price | stockQuantity | createdAt</summary>
    public string? SortBy { get; set; } = "createdAt";

    /// <summary>asc | desc</summary>
    public string? SortOrder { get; set; } = "desc";
}
