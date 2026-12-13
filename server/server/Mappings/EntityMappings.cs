using server.DTOs;
using server.Models;

namespace server.Mappings;

/// <summary>
/// Explicit entity -> DTO projections. Kept in one place so the response shape
/// is obvious and no reflection-based mapper is required.
/// </summary>
public static class EntityMappings
{
    public static ProductResponseDto ToResponseDto(this Product product)
    {
        ArgumentNullException.ThrowIfNull(product);

        return new ProductResponseDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            CreatedAt = product.CreatedAt,
            UpdatedAt = product.UpdatedAt,
            Categories = product.ProductCategories
                .Where(productCategory => productCategory.Category is not null)
                .Select(productCategory => new ProductCategoryDto
                {
                    Id = productCategory.Category.Id,
                    Name = productCategory.Category.Name
                })
                .ToList()
        };
    }

    public static CategoryResponseDto ToResponseDto(this Category category)
    {
        ArgumentNullException.ThrowIfNull(category);

        return new CategoryResponseDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            CreatedAt = category.CreatedAt,
            ProductCount = category.ProductCategories.Count
        };
    }

    public static OrderResponseDto ToResponseDto(this Order order)
    {
        ArgumentNullException.ThrowIfNull(order);

        return new OrderResponseDto
        {
            Id = order.Id,
            CustomerId = order.CustomerId,
            OrderValue = order.OrderValue,
            OrderDate = order.OrderDate,
            Items = order.Items
                .OrderBy(item => item.ProductId)
                .Select(item => new OrderItemResponseDto
                {
                    Id = item.Id,
                    ProductId = item.ProductId,
                    ProductName = item.ProductName,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitPrice,
                    LineTotal = item.UnitPrice * item.Quantity
                })
                .ToList()
        };
    }
}
