using System.ComponentModel.DataAnnotations;

namespace server.Models;

/// <summary>
/// A product line on an order. Name and price are snapshots taken when the
/// order is created so later product changes do not rewrite order history.
/// </summary>
public class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public int ProductId { get; set; }

    [Required]
    [StringLength(100)]
    public string ProductName { get; set; } = string.Empty;

    public int Quantity { get; set; }

    public decimal UnitPrice { get; set; }

    public Order Order { get; set; } = null!;
}
