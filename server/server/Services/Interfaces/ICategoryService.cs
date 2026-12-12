using server.DTOs;

namespace server.Services.Interfaces;

public interface ICategoryService
{
    Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<CategoryResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default);

    Task<CategoryResponseDto> CreateAsync(
        CategoryCreateDto dto,
        CancellationToken cancellationToken = default);

    Task<CategoryResponseDto> UpdateAsync(
        int id,
        CategoryUpdateDto dto,
        CancellationToken cancellationToken = default);

    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
