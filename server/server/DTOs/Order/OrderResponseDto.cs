namespace server.DTOs;

/// <summary>Order returned to clients.</summary>
public class OrderResponseDto
{
    public int Id { get; set; }

    public int CustomerId { get; set; }

    public decimal OrderValue { get; set; }

    public DateTime OrderDate { get; set; }

    public IReadOnlyList<OrderItemResponseDto> Items { get; set; }
        = Array.Empty<OrderItemResponseDto>();
}
