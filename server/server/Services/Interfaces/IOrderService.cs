using server.Common;
using server.DTOs;
using server.Models;

namespace server.Services.Interfaces;

public interface IOrderService
{
    Task<PagedResult<OrderResponseDto>> GetOrdersAsync(
        OrderQueryDto query,
        CancellationToken cancellationToken = default);

    Task<OrderResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns only the latest order per customer by running the stored orders
    /// through <see cref="RemoveDuplicateOrders"/>.
    /// </summary>
    Task<IReadOnlyList<OrderResponseDto>> GetUniqueOrdersAsync(
        CancellationToken cancellationToken = default);

    Task<OrderResponseDto> CreateAsync(
        OrderCreateDto dto,
        CancellationToken cancellationToken = default);

    Task<OrderResponseDto> UpdateAsync(
        int id,
        OrderCreateDto dto,
        CancellationToken cancellationToken = default);

    Task DeleteAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Keeps only the most recent order per customer.
    /// </summary>
    IEnumerable<Order> RemoveDuplicateOrders(IEnumerable<Order> orders);
}
