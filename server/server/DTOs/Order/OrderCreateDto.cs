namespace server.DTOs;

/// <summary>Payload for creating or replacing an order.</summary>
public class OrderCreateDto
{
    public int CustomerId { get; set; }

    public decimal OrderValue { get; set; }

    public DateTime OrderDate { get; set; }
}
