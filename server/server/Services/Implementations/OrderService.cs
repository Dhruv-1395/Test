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
    private readonly IProductRepository _productRepository;

    public OrderService(
        IOrderRepository orderRepository,
        IProductRepository productRepository)
    {
        _orderRepository = orderRepository;
        _productRepository = productRepository;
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
        var items = await BuildItemsAsync(dto.Items, cancellationToken);

        var order = new Order
        {
            CustomerId = dto.CustomerId,
            OrderDate = dto.OrderDate.AsUtc(),
            OrderValue = items.Sum(item => item.UnitPrice * item.Quantity)
        };

        foreach (var item in items)
        {
            item.Order = order;
            order.Items.Add(item);
        }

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

        var items = await BuildItemsAsync(dto.Items, cancellationToken);

        order.CustomerId = dto.CustomerId;
        order.OrderValue = items.Sum(item => item.UnitPrice * item.Quantity);
        order.OrderDate = dto.OrderDate.AsUtc();

        _orderRepository.ReplaceItems(order, items);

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
    /// Resolves the selected products and snapshots their current name and price
    /// into order lines. The client never supplies prices or the order total.
    /// </summary>
    private async Task<IReadOnlyList<OrderItem>> BuildItemsAsync(
        IReadOnlyList<OrderItemCreateDto>? requestedItems,
        CancellationToken cancellationToken)
    {
        if (requestedItems is null || requestedItems.Count == 0)
        {
            throw new ValidationAppException(
                "Items",
                "At least one product must be selected.");
        }

        var productIds = requestedItems
            .Select(item => item.ProductId)
            .Distinct()
            .ToArray();

        var products = await _productRepository
            .GetByIdsAsync(productIds, asNoTracking: true, cancellationToken);

        var productsById = products.ToDictionary(product => product.Id);

        var missingIds = productIds
            .Where(productId => !productsById.ContainsKey(productId))
            .ToList();

        if (missingIds.Count > 0)
        {
            throw new ValidationAppException(
                "Items",
                $"The following product IDs do not exist: {string.Join(", ", missingIds)}.");
        }

        return requestedItems
            .Select(requestedItem =>
            {
                var product = productsById[requestedItem.ProductId];

                return new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    Quantity = requestedItem.Quantity,
                    UnitPrice = product.Price
                };
            })
            .ToList();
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
