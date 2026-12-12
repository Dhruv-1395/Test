using FluentValidation;
using server.DTOs;

namespace server.Validators;

public class ProductCreateValidator : AbstractValidator<ProductCreateDto>
{
    public ProductCreateValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Product name is required.")
            .MinimumLength(3).WithMessage("Product name must be at least 3 characters.")
            .MaximumLength(100).WithMessage("Product name must not exceed 100 characters.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Product description is required.")
            .MaximumLength(500).WithMessage("Product description must not exceed 500 characters.");

        RuleFor(x => x.Price)
            .GreaterThan(0).WithMessage("Price must be greater than 0.");

        RuleFor(x => x.StockQuantity)
            .GreaterThanOrEqualTo(0).WithMessage("Stock quantity must be greater than or equal to 0.");

        RuleFor(x => x.CategoryIds)
            .NotNull().WithMessage("Category IDs are required.")
            .NotEmpty().WithMessage("At least one category ID is required.")
            .Must(ids => ids == null || ids.All(id => id > 0))
            .WithMessage("Category IDs must be positive integers.")
            .Must(ids => ids == null || ids.Distinct().Count() == ids.Count)
            .WithMessage("Category IDs must not contain duplicates.");
    }
}
