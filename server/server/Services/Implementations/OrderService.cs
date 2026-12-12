using server.Common;
using server.Common.Exceptions;
using server.DTOs;
using server.Mappings;
using server.Models;
using server.Repositories.Interfaces;
using server.Services.Interfaces;

namespace server.Services.Implementations;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;

    public OrderService(IOrderRepository orderRepository)
    {
        _orderRepository = orderRepository;
    }

    public async Task<PagedResult<OrderResponseDto>> GetOrdersAsync(
        OrderQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var (items, totalCount) = await _orderRepository
            .GetPagedAsync(query, cancellationToken);

        var data = items
            .Select(order => order.ToResponseDto())
            .ToList();

        return PagedResult<OrderResponseDto>.Create(
            data,
            query.PageNumber,
            query.PageSize,
            totalCount);
    }

    public async Task<OrderResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository
            .GetByIdAsync(id, asNoTracking: true, cancellationToken);

        if (order is null)
        {
            throw new NotFoundException($"Order with ID {id} was not found.");
        }

        return order.ToResponseDto();
    }

    /// <summary>
    /// Returns the most recent order for each customer. The full order set is
    /// loaded and passed through <see cref="RemoveDuplicateOrders"/>, which runs
    /// in O(n) time.
    /// </summary>
    public async Task<IReadOnlyList<OrderResponseDto>> GetUniqueOrdersAsync(
        CancellationToken cancellationToken = default)
    {
        var orders = await _orderRepository
            .GetAllAsync(cancellationToken);

        return RemoveDuplicateOrders(orders)
            .Select(order => order.ToResponseDto())
            .ToList();
    }

    public async Task<OrderResponseDto> CreateAsync(
        OrderCreateDto dto,
        CancellationToken cancellationToken = default)
    {
        var order = new Order
        {
            CustomerId = dto.CustomerId,
            OrderValue = dto.OrderValue,
            OrderDate = dto.OrderDate.AsUtc()
        };

        await _orderRepository.AddAsync(order, cancellationToken);
        await _orderRepository.SaveChangesAsync(cancellationToken);

        return order.ToResponseDto();
    }

    public async Task<OrderResponseDto> UpdateAsync(
        int id,
        OrderCreateDto dto,
        CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository
            .GetByIdAsync(id, asNoTracking: false, cancellationToken);

        if (order is null)
        {
            throw new NotFoundException($"Order with ID {id} was not found.");
        }

        order.CustomerId = dto.CustomerId;
        order.OrderValue = dto.OrderValue;
        order.OrderDate = dto.OrderDate.AsUtc();

        await _orderRepository.SaveChangesAsync(cancellationToken);

        return order.ToResponseDto();
    }

    public async Task DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository
            .GetByIdAsync(id, asNoTracking: false, cancellationToken);

        if (order is null)
        {
            throw new NotFoundException($"Order with ID {id} was not found.");
        }

        _orderRepository.Remove(order);
        await _orderRepository.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Removes duplicate orders, keeping only the most recent order per
    /// <see cref="Order.CustomerId"/>. When two orders share the same timestamp
    /// the higher Id wins, which makes the result deterministic.
    /// </summary>
    /// <remarks>
    /// Time complexity: O(n) on average, because each order is visited once and
    /// dictionary lookups are O(1) amortised. Space complexity: O(k), where k is
    /// the number of distinct customers. Null input returns an empty sequence.
    /// </remarks>
    public IEnumerable<Order> RemoveDuplicateOrders(IEnumerable<Order> orders)
    {
        if (orders is null)
        {
            return Array.Empty<Order>();
        }

        var latestByCustomer = new Dictionary<int, Order>();

        foreach (var order in orders)
        {
            if (order is null)
            {
                continue;
            }

            if (!latestByCustomer.TryGetValue(order.CustomerId, out var current) ||
                order.OrderDate > current.OrderDate ||
                (order.OrderDate == current.OrderDate && order.Id > current.Id))
            {
                latestByCustomer[order.CustomerId] = order;
            }
        }

        return latestByCustomer.Values
            .OrderBy(order => order.CustomerId)
            .ToList();
    }
}
