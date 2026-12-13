using server.DTOs;
using server.Models;

namespace server.Repositories.Interfaces;

public interface IProductRepository
{
    /// <summary>
    /// Returns a page of products and the total number of records matching the
    /// filter. Filtering, sorting, counting and paging are all executed by the
    /// database.
    /// </summary>
    Task<(IReadOnlyList<Product> Items, int TotalCount)> GetPagedAsync(
        ProductQueryDto query,
        CancellationToken cancellationToken = default);

    Task<Product?> GetByIdAsync(
        int id,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns all products whose IDs are in <paramref name="ids"/>. Used when
    /// building order items so prices can be read in a single query.
    /// </summary>
    Task<IReadOnlyList<Product>> GetByIdsAsync(
        IReadOnlyCollection<int> ids,
        bool asNoTracking = true,
        CancellationToken cancellationToken = default);

    Task<bool> ExistsAsync(int id, CancellationToken cancellationToken = default);

    Task AddAsync(Product product, CancellationToken cancellationToken = default);

    void Update(Product product);

    void Remove(Product product);

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
