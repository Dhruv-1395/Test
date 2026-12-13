using System.ComponentModel.DataAnnotations;

namespace server.Models;

/// <summary>
/// Customer order. Kept deliberately small per the API contract.
/// </summary>
public class Order
{
    public int Id { get; set; }

    [Required]
    public int CustomerId { get; set; }

    [Required]
    public decimal OrderValue { get; set; }

    [Required]
    public DateTime OrderDate { get; set; }

    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}
