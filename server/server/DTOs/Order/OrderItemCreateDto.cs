namespace server.DTOs;

/// <summary>
/// A product selected for an order. Quantity defaults to 1 when omitted.
/// </summary>
public class OrderItemCreateDto
{
    public int ProductId { get; set; }

    public int Quantity { get; set; } = 1;
}
