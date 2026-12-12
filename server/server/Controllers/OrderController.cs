using Microsoft.AspNetCore.Mvc;
using server.Common;
using server.DTOs;
using server.Services.Interfaces;

namespace server.Controllers;

[ApiController]
[Route("api/orders")]
[Produces("application/json")]
public class OrderController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrderController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    /// <summary>
    /// Returns a filtered, sorted and paginated list of orders.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<OrderResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PagedResult<OrderResponseDto>>> GetOrders(
        [FromQuery] OrderQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await _orderService
            .GetOrdersAsync(query, cancellationToken);

        return Ok(result);
    }

    /// <summary>
    /// Returns only the latest order per customer. Duplicate orders are removed
    /// by <c>OrderService.RemoveDuplicateOrders</c>.
    /// </summary>
    [HttpGet("unique")]
    [ProducesResponseType(
        typeof(IReadOnlyList<OrderResponseDto>),
        StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<OrderResponseDto>>> GetUniqueOrders(
        CancellationToken cancellationToken)
    {
        var orders = await _orderService
            .GetUniqueOrdersAsync(cancellationToken);

        return Ok(orders);
    }

    /// <summary>
    /// Returns a single order by ID.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<OrderResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<OrderResponseDto>>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var order = await _orderService
            .GetByIdAsync(id, cancellationToken);

        return Ok(ApiResponse<OrderResponseDto>.Ok(order));
    }

    /// <summary>
    /// Creates an order.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<OrderResponseDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<OrderResponseDto>>> Create(
        [FromBody] OrderCreateDto dto,
        CancellationToken cancellationToken)
    {
        var order = await _orderService
            .CreateAsync(dto, cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = order.Id },
            ApiResponse<OrderResponseDto>.Ok(
                order,
                "Order created successfully."));
    }

    /// <summary>
    /// Replaces an existing order.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<OrderResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<OrderResponseDto>>> Update(
        int id,
        [FromBody] OrderCreateDto dto,
        CancellationToken cancellationToken)
    {
        var order = await _orderService
            .UpdateAsync(id, dto, cancellationToken);

        return Ok(ApiResponse<OrderResponseDto>.Ok(
            order,
            "Order updated successfully."));
    }

    /// <summary>
    /// Deletes an order.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken)
    {
        await _orderService.DeleteAsync(id, cancellationToken);

        return NoContent();
    }
}
