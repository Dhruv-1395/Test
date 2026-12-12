using Microsoft.EntityFrameworkCore;
using server.Data;
using server.Models;
using server.Repositories.Interfaces;

namespace server.Repositories.Implementations;

public class CategoryRepository : ICategoryRepository
{
    private readonly ApplicationDbContext _context;

    public CategoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<Category>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Categories
            .AsNoTracking()
            .Include(category => category.ProductCategories)
            .OrderBy(category => category.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<Category?> GetByIdAsync(
        int id,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default)
    {
        IQueryable<Category> query = _context.Categories
            .Include(category => category.ProductCategories);

        if (asNoTracking)
        {
            query = query.AsNoTracking();
        }

        return await query.FirstOrDefaultAsync(
            category => category.Id == id,
            cancellationToken);
    }

    public async Task<IReadOnlyList<Category>> GetByIdsAsync(
        IReadOnlyCollection<int> ids,
        CancellationToken cancellationToken = default)
    {
        if (ids.Count == 0)
        {
            return Array.Empty<Category>();
        }

        return await _context.Categories
            .AsNoTracking()
            .Where(category => ids.Contains(category.Id))
            .ToListAsync(cancellationToken);
    }

    public Task<bool> ExistsByNameAsync(
        string name,
        int? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalized = name.Trim().ToLowerInvariant();

        return _context.Categories
            .AsNoTracking()
            .AnyAsync(
                category =>
                    category.Name.ToLower() == normalized &&
                    (!excludeId.HasValue || category.Id != excludeId.Value),
                cancellationToken);
    }

    public Task<bool> HasProductsAsync(
        int categoryId,
        CancellationToken cancellationToken = default)
    {
        return _context.ProductCategories
            .AsNoTracking()
            .AnyAsync(
                productCategory => productCategory.CategoryId == categoryId,
                cancellationToken);
    }

    public Task AddAsync(
        Category category,
        CancellationToken cancellationToken = default)
    {
        return _context.Categories.AddAsync(category, cancellationToken).AsTask();
    }

    public void Update(Category category)
    {
        _context.Categories.Update(category);
    }

    public void Remove(Category category)
    {
        _context.Categories.Remove(category);
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _context.SaveChangesAsync(cancellationToken);
    }
}
