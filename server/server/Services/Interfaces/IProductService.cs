using server.Common;
using server.DTOs;

namespace server.Services.Interfaces;

public interface IProductService
{
    Task<PagedResult<ProductResponseDto>> GetProductsAsync(
        ProductQueryDto query,
        CancellationToken cancellationToken = default);

    Task<ProductResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    Task<ProductResponseDto> CreateAsync(
        ProductCreateDto dto,
        CancellationToken cancellationToken = default);

    Task<ProductResponseDto> UpdateAsync(
        int id,
        ProductUpdateDto dto,
        CancellationToken cancellationToken = default);

    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
