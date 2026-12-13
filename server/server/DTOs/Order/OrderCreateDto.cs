namespace server.DTOs;

/// <summary>
/// Payload for creating or replacing an order. The order value is calculated
/// from the selected products and their current prices, so it is not accepted
/// from the client.
/// </summary>
public class OrderCreateDto
{
    public int CustomerId { get; set; }

    public DateTime OrderDate { get; set; }

    public List<OrderItemCreateDto> Items { get; set; } = new();
}
