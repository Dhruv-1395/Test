using Microsoft.EntityFrameworkCore;
using server.Common;
using server.Data;
using server.DTOs;
using server.Models;
using server.Repositories.Interfaces;

namespace server.Repositories.Implementations;

public class ProductRepository : IProductRepository
{
    private readonly ApplicationDbContext _context;

    public ProductRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(IReadOnlyList<Product> Items, int TotalCount)> GetPagedAsync(
        ProductQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var pageNumber = query.PageNumber < 1 ? 1 : query.PageNumber;
        var pageSize = query.PageSize is < 1 or > 100 ? 10 : query.PageSize;

        // IQueryable keeps the filtering in SQL; nothing is materialized here.
        IQueryable<Product> products = _context.Products.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLowerInvariant();

            products = products.Where(product =>
                product.Name.ToLower().Contains(term) ||
                product.Description.ToLower().Contains(term));
        }

        if (query.CategoryId.HasValue)
        {
            var categoryId = query.CategoryId.Value;

            products = products.Where(product =>
                product.ProductCategories.Any(pc => pc.CategoryId == categoryId));
        }

        if (query.MinPrice.HasValue)
        {
            var minPrice = query.MinPrice.Value;
            products = products.Where(product => product.Price >= minPrice);
        }

        if (query.MaxPrice.HasValue)
        {
            var maxPrice = query.MaxPrice.Value;
            products = products.Where(product => product.Price <= maxPrice);
        }

        if (query.InStock.HasValue)
        {
            products = query.InStock.Value
                ? products.Where(product => product.StockQuantity > 0)
                : products.Where(product => product.StockQuantity == 0);
        }

        // Count the filtered set before paging.
        var totalCount = await products.CountAsync(cancellationToken);

        var ordered = ApplySorting(products, query.SortBy, query.SortOrder);

        var items = await ordered
            .Include(product => product.ProductCategories)
            .ThenInclude(productCategory => productCategory.Category)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<Product?> GetByIdAsync(
        int id,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default)
    {
        IQueryable<Product> query = _context.Products
            .Include(product => product.ProductCategories)
            .ThenInclude(productCategory => productCategory.Category);

        if (asNoTracking)
        {
            query = query.AsNoTracking();
        }

        return await query.FirstOrDefaultAsync(
            product => product.Id == id,
            cancellationToken);
    }

    public Task<bool> ExistsAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        return _context.Products
            .AsNoTracking()
            .AnyAsync(product => product.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<Product>> GetByIdsAsync(
        IReadOnlyCollection<int> ids,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default)
    {
        if (ids.Count == 0)
        {
            return Array.Empty<Product>();
        }

        IQueryable<Product> query = _context.Products;

        if (asNoTracking)
        {
            query = query.AsNoTracking();
        }

        return await query
            .Where(product => ids.Contains(product.Id))
            .ToListAsync(cancellationToken);
    }

    public Task AddAsync(
        Product product,
        CancellationToken cancellationToken = default)
    {
        return _context.Products.AddAsync(product, cancellationToken).AsTask();
    }

    public void Update(Product product)
    {
        _context.Products.Update(product);
    }

    public void Remove(Product product)
    {
        _context.Products.Remove(product);
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _context.SaveChangesAsync(cancellationToken);
    }

    private static IOrderedQueryable<Product> ApplySorting(
        IQueryable<Product> products,
        string? sortBy,
        string? sortOrder)
    {
        var descending = string.Equals(
            sortOrder,
            "desc",
            StringComparison.OrdinalIgnoreCase);

        IOrderedQueryable<Product> ordered = sortBy?.ToLowerInvariant() switch
        {
            "name" => descending
                ? products.OrderByDescending(product => product.Name)
                : products.OrderBy(product => product.Name),

            "price" => descending
                ? products.OrderByDescending(product => product.Price)
                : products.OrderBy(product => product.Price),

            "stockquantity" => descending
                ? products.OrderByDescending(product => product.StockQuantity)
                : products.OrderBy(product => product.StockQuantity),

            "createdat" => descending
                ? products.OrderByDescending(product => product.CreatedAt)
                : products.OrderBy(product => product.CreatedAt),

            _ => products.OrderByDescending(product => product.CreatedAt)
        };

        // Stable tie-breaker so paging does not return duplicates.
        return ordered.ThenBy(product => product.Id);
    }
}
