using FluentValidation;
using server.DTOs;

namespace server.Validators;

public class ProductQueryValidator : AbstractValidator<ProductQueryDto>
{
    private static readonly string[] AllowedSortFields =
    {
        "name", "price", "stockQuantity", "createdAt"
    };

    private static readonly string[] AllowedSortOrders = { "asc", "desc" };

    public ProductQueryValidator()
    {
        RuleFor(x => x.PageNumber)
            .GreaterThanOrEqualTo(1).WithMessage("PageNumber must be at least 1.");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, 100)
            .WithMessage("PageSize must be between 1 and 100.");

        RuleFor(x => x.MinPrice)
            .GreaterThanOrEqualTo(0).When(x => x.MinPrice.HasValue)
            .WithMessage("MinPrice must be greater than or equal to 0.");

        RuleFor(x => x.MaxPrice)
            .GreaterThanOrEqualTo(0).When(x => x.MaxPrice.HasValue)
            .WithMessage("MaxPrice must be greater than or equal to 0.");

        RuleFor(x => x)
            .Must(x => !x.MinPrice.HasValue || !x.MaxPrice.HasValue || x.MaxPrice >= x.MinPrice)
            .WithName("PriceRange")
            .WithMessage("MaxPrice must be greater than or equal to MinPrice.");

        RuleFor(x => x.CategoryId)
            .GreaterThan(0).When(x => x.CategoryId.HasValue)
            .WithMessage("CategoryId must be greater than 0.");

        RuleFor(x => x.SortBy)
            .Must(value => string.IsNullOrWhiteSpace(value) ||
                           AllowedSortFields.Contains(value, StringComparer.OrdinalIgnoreCase))
            .WithMessage("SortBy must be one of: name, price, stockQuantity, createdAt.");

        RuleFor(x => x.SortOrder)
            .Must(value => string.IsNullOrWhiteSpace(value) ||
                           AllowedSortOrders.Contains(value, StringComparer.OrdinalIgnoreCase))
            .WithMessage("SortOrder must be 'asc' or 'desc'.");
    }
}
