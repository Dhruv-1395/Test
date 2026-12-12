using server.Common.Exceptions;
using server.DTOs;
using server.Mappings;
using server.Models;
using server.Repositories.Interfaces;
using server.Services.Interfaces;

namespace server.Services.Implementations;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var categories = await _categoryRepository
            .GetAllAsync(cancellationToken);

        return categories
            .Select(category => category.ToResponseDto())
            .ToList();
    }

    public async Task<CategoryResponseDto> GetByIdAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository
            .GetByIdAsync(id, asNoTracking: true, cancellationToken);

        if (category is null)
        {
            throw new NotFoundException($"Category with ID {id} was not found.");
        }

        return category.ToResponseDto();
    }

    public async Task<CategoryResponseDto> CreateAsync(
        CategoryCreateDto dto,
        CancellationToken cancellationToken = default)
    {
        var name = dto.Name.Trim();

        if (await _categoryRepository.ExistsByNameAsync(name, null, cancellationToken))
        {
            throw new ConflictException(
                $"A category named '{name}' already exists.");
        }

        var category = new Category
        {
            Name = name,
            Description = NormalizeDescription(dto.Description),
            CreatedAt = DateTime.UtcNow
        };

        await _categoryRepository.AddAsync(category, cancellationToken);
        await _categoryRepository.SaveChangesAsync(cancellationToken);

        return category.ToResponseDto();
    }

    public async Task<CategoryResponseDto> UpdateAsync(
        int id,
        CategoryUpdateDto dto,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository
            .GetByIdAsync(id, asNoTracking: false, cancellationToken);

        if (category is null)
        {
            throw new NotFoundException($"Category with ID {id} was not found.");
        }

        var name = dto.Name.Trim();

        if (await _categoryRepository.ExistsByNameAsync(name, id, cancellationToken))
        {
            throw new ConflictException(
                $"A category named '{name}' already exists.");
        }

        category.Name = name;
        category.Description = NormalizeDescription(dto.Description);

        await _categoryRepository.SaveChangesAsync(cancellationToken);

        return category.ToResponseDto();
    }

    public async Task DeleteAsync(
        int id,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository
            .GetByIdAsync(id, asNoTracking: false, cancellationToken);

        if (category is null)
        {
            throw new NotFoundException($"Category with ID {id} was not found.");
        }

        if (await _categoryRepository.HasProductsAsync(id, cancellationToken))
        {
            throw new ConflictException(
                "Category cannot be deleted because it is associated with one or more products.");
        }

        _categoryRepository.Remove(category);
        await _categoryRepository.SaveChangesAsync(cancellationToken);
    }

    private static string? NormalizeDescription(string? description)
    {
        return string.IsNullOrWhiteSpace(description)
            ? null
            : description.Trim();
    }
}
