namespace server.DTOs;

/// <summary>
/// Server-side query parameters for orders. All values bind from the query string.
/// </summary>
public class OrderQueryDto
{
    public int PageNumber { get; set; } = 1;

    public int PageSize { get; set; } = 10;

    public int? CustomerId { get; set; }

    public decimal? MinOrderValue { get; set; }

    public decimal? MaxOrderValue { get; set; }

    public DateTime? StartDate { get; set; }

    public DateTime? EndDate { get; set; }

    /// <summary>id | customerId | orderValue | orderDate</summary>
    public string? SortBy { get; set; } = "orderDate";

    /// <summary>asc | desc</summary>
    public string? SortOrder { get; set; } = "desc";
}
