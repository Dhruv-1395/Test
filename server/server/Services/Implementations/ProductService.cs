using server.Common;
using server.Common.Exceptions;
using server.DTOs;
using server.Mappings;
using server.Models;
using server.Repositories.Interfaces;
using server.Services.Interfaces;

namespace server.Services.Implementations;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IOrderRepository _orderRepository;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IOrderRepository orderRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _orderRepository = orderRepository;
    }

    public async Task<PagedResult<ProductResponseDto>> GetProductsAsync(
        ProductQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var (items, totalCount) = await _productRepository
            .GetPagedAsync(query, cancellationToken);

        var data = items
            .Select(product => product.ToResponseDto())
            .ToList();

        return PagedResult<ProductResponseDto>.Create(
            data,
            query.PageNumber,
            query.PageSize,
            totalCount);
    }

    public async Task<ProductResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var product = await _productRepository
            .GetByIdAsync(id, asNoTracking: true, cancellationToken);

        if (product is null)
        {
            throw new NotFoundException($"Product with ID {id} was not found.");
        }

        return product.ToResponseDto();
    }

    public async Task<ProductResponseDto> CreateAsync(
        ProductCreateDto dto,
        CancellationToken cancellationToken = default)
    {
        var categoryIds = dto.CategoryIds.Distinct().ToList();
        await EnsureCategoriesExistAsync(categoryIds, cancellationToken);

        var now = DateTime.UtcNow;

        var product = new Product
        {
            Name = dto.Name.Trim(),
            Description = dto.Description.Trim(),
            Price = dto.Price,
            StockQuantity = dto.StockQuantity,
            CreatedAt = now,
            UpdatedAt = now
        };

        // Only the FK is set for existing categories; the graph must not
        // re-insert them.
        foreach (var categoryId in categoryIds)
        {
            product.ProductCategories.Add(new ProductCategory
            {
                Product = product,
                CategoryId = categoryId
            });
        }

        await _productRepository.AddAsync(product, cancellationToken);
        await _productRepository.SaveChangesAsync(cancellationToken);

        var created = await _productRepository.GetByIdAsync(
            product.Id,
            asNoTracking: true,
            cancellationToken)
            ?? throw new NotFoundException(
                $"Product with ID {product.Id} was not found after creation.");

        return created.ToResponseDto();
    }

    public async Task<ProductResponseDto> UpdateAsync(
        int id,
        ProductUpdateDto dto,
        CancellationToken cancellationToken = default)
    {
        var product = await _productRepository
            .GetByIdAsync(id, asNoTracking: false, cancellationToken);

        if (product is null)
        {
            throw new NotFoundException($"Product with ID {id} was not found.");
        }

        var categoryIds = dto.CategoryIds.Distinct().ToList();
        await EnsureCategoriesExistAsync(categoryIds, cancellationToken);

        product.Name = dto.Name.Trim();
        product.Description = dto.Description.Trim();
        product.Price = dto.Price;
        product.StockQuantity = dto.StockQuantity;
        product.UpdatedAt = DateTime.UtcNow;

        // Diff the junction rows instead of clearing everything: removing and
        // re-adding the same composite key in one unit of work confuses EF.
        var existingCategoryIds = product.ProductCategories
            .Select(productCategory => productCategory.CategoryId)
            .ToHashSet();

        var toRemove = product.ProductCategories
            .Where(productCategory => !categoryIds.Contains(productCategory.CategoryId))
            .ToList();

        foreach (var productCategory in toRemove)
        {
            product.ProductCategories.Remove(productCategory);
        }

        foreach (var categoryId in categoryIds.Where(
                     categoryId => !existingCategoryIds.Contains(categoryId)))
        {
            product.ProductCategories.Add(new ProductCategory
            {
                Product = product,
                CategoryId = categoryId
            });
        }

        await _productRepository.SaveChangesAsync(cancellationToken);

        var updated = await _productRepository.GetByIdAsync(
            id,
            asNoTracking: true,
            cancellationToken)
            ?? throw new NotFoundException(
                $"Product with ID {id} was not found after update.");

        return updated.ToResponseDto();
    }

    public async Task DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var product = await _productRepository
            .GetByIdAsync(id, asNoTracking: false, cancellationToken);

        if (product is null)
        {
            throw new NotFoundException($"Product with ID {id} was not found.");
        }

        if (await _orderRepository.HasProductAsync(id, cancellationToken))
        {
            throw new ConflictException(
                $"Product with ID {id} cannot be deleted because it is used in one or more orders.");
        }

        _productRepository.Remove(product);
        await _productRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task EnsureCategoriesExistAsync(
        IReadOnlyCollection<int> categoryIds,
        CancellationToken cancellationToken)
    {
        if (categoryIds.Count == 0)
        {
            throw new ValidationAppException(
                "CategoryIds",
                "At least one category ID is required.");
        }

        var categories = await _categoryRepository
            .GetByIdsAsync(categoryIds, cancellationToken);

        if (categories.Count == categoryIds.Count)
        {
            return;
        }

        var foundIds = categories.Select(category => category.Id).ToHashSet();
        var missingIds = categoryIds.Where(id => !foundIds.Contains(id));

        throw new ValidationAppException(
            "CategoryIds",
            $"The following category IDs do not exist: {string.Join(", ", missingIds)}.");
    }
}
