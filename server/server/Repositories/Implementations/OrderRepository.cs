using Microsoft.EntityFrameworkCore;
using server.Common;
using server.Data;
using server.DTOs;
using server.Models;
using server.Repositories.Interfaces;

namespace server.Repositories.Implementations;

public class OrderRepository : IOrderRepository
{
    private readonly ApplicationDbContext _context;

    public OrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(IReadOnlyList<Order> Items, int TotalCount)> GetPagedAsync(
        OrderQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var pageNumber = query.PageNumber < 1 ? 1 : query.PageNumber;
        var pageSize = query.PageSize is < 1 or > 100 ? 10 : query.PageSize;

        IQueryable<Order> orders = _context.Orders
            .AsNoTracking()
            .Include(order => order.Items);

        if (query.CustomerId.HasValue)
        {
            var customerId = query.CustomerId.Value;
            orders = orders.Where(order => order.CustomerId == customerId);
        }

        if (query.MinOrderValue.HasValue)
        {
            var minOrderValue = query.MinOrderValue.Value;
            orders = orders.Where(order => order.OrderValue >= minOrderValue);
        }

        if (query.MaxOrderValue.HasValue)
        {
            var maxOrderValue = query.MaxOrderValue.Value;
            orders = orders.Where(order => order.OrderValue <= maxOrderValue);
        }

        if (query.StartDate.HasValue)
        {
            var startDate = query.StartDate.Value.AsUtc();
            orders = orders.Where(order => order.OrderDate >= startDate);
        }

        if (query.EndDate.HasValue)
        {
            var endDate = query.EndDate.Value;

            // A date-only end value ("2026-12-31") should include the whole day.
            var endExclusive = endDate.TimeOfDay == TimeSpan.Zero
                ? DateTime.SpecifyKind(endDate.Date.AddDays(1), DateTimeKind.Utc)
                : endDate.AsUtc();

            orders = orders.Where(order => order.OrderDate < endExclusive);
        }

        var totalCount = await orders.CountAsync(cancellationToken);

        var ordered = ApplySorting(orders, query.SortBy, query.SortOrder);

        var items = await ordered
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<Order?> GetByIdAsync(
        int id,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default)
    {
        IQueryable<Order> query = _context.Orders
            .Include(order => order.Items);

        if (asNoTracking)
        {
            query = query.AsNoTracking();
        }

        return await query.FirstOrDefaultAsync(
            order => order.Id == id,
            cancellationToken);
    }

    public async Task<IReadOnlyList<Order>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Orders
            .AsNoTracking()
            .Include(order => order.Items)
            .OrderByDescending(order => order.OrderDate)
            .ThenByDescending(order => order.Id)
            .ToListAsync(cancellationToken);
    }

    public Task AddAsync(
        Order order,
        CancellationToken cancellationToken = default)
    {
        return _context.Orders.AddAsync(order, cancellationToken).AsTask();
    }

    public void Update(Order order)
    {
        _context.Orders.Update(order);
    }

    public void ReplaceItems(Order order, IReadOnlyList<OrderItem> items)
    {
        foreach (var existing in order.Items.ToList())
        {
            order.Items.Remove(existing);
        }

        foreach (var item in items)
        {
            order.Items.Add(item);
        }
    }

    public Task<bool> HasProductAsync(
        int productId,
        CancellationToken cancellationToken = default)
    {
        return _context.OrderItems
            .AsNoTracking()
            .AnyAsync(
                item => item.ProductId == productId,
                cancellationToken);
    }

    public void Remove(Order order)
    {
        _context.Orders.Remove(order);
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _context.SaveChangesAsync(cancellationToken);
    }

    private static IOrderedQueryable<Order> ApplySorting(
        IQueryable<Order> orders,
        string? sortBy,
        string? sortOrder)
    {
        var descending = string.Equals(
            sortOrder,
            "desc",
            StringComparison.OrdinalIgnoreCase);

        IOrderedQueryable<Order> ordered = sortBy?.ToLowerInvariant() switch
        {
            "id" => descending
                ? orders.OrderByDescending(order => order.Id)
                : orders.OrderBy(order => order.Id),

            "customerid" => descending
                ? orders.OrderByDescending(order => order.CustomerId)
                : orders.OrderBy(order => order.CustomerId),

            "ordervalue" => descending
                ? orders.OrderByDescending(order => order.OrderValue)
                : orders.OrderBy(order => order.OrderValue),

            "orderdate" => descending
                ? orders.OrderByDescending(order => order.OrderDate)
                : orders.OrderBy(order => order.OrderDate),

            _ => orders.OrderByDescending(order => order.OrderDate)
        };

        return ordered.ThenBy(order => order.Id);
    }
}
