using server.DTOs;
using server.Models;

namespace server.Repositories.Interfaces;

public interface IOrderRepository
{
    /// <summary>
    /// Returns a page of orders and the total number of records matching the
    /// filter. All work is translated to SQL.
    /// </summary>
    Task<(IReadOnlyList<Order> Items, int TotalCount)> GetPagedAsync(
        OrderQueryDto query,
        CancellationToken cancellationToken = default);

    Task<Order?> GetByIdAsync(
        int id,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns every order. Used by the duplicate-removal endpoint, which needs
    /// the full set in memory before latest-per-customer deduplication.
    /// </summary>
    Task<IReadOnlyList<Order>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task AddAsync(Order order, CancellationToken cancellationToken = default);

    void Update(Order order);

    /// <summary>
    /// Replaces an order's product lines with <paramref name="items"/>. EF Core
    /// deletes the removed lines (cascade) and inserts the new ones on save.
    /// </summary>
    void ReplaceItems(Order order, IReadOnlyList<OrderItem> items);

    /// <summary>
    /// Returns true when at least one order line references the product.
    /// Used to block deleting products that are part of order history.
    /// </summary>
    Task<bool> HasProductAsync(
        int productId,
        CancellationToken cancellationToken = default);

    void Remove(Order order);

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
