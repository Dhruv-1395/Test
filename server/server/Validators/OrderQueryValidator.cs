using FluentValidation;
using server.DTOs;

namespace server.Validators;

public class OrderQueryValidator : AbstractValidator<OrderQueryDto>
{
    private static readonly string[] AllowedSortFields = { "id", "customerId", "orderValue", "orderDate" };

    private static readonly string[] AllowedSortOrders = { "asc", "desc" };

    public OrderQueryValidator()
    {
        RuleFor(x => x.PageNumber)
            .GreaterThanOrEqualTo(1).WithMessage("PageNumber must be at least 1.");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, 100)
            .WithMessage("PageSize must be between 1 and 100.");

        RuleFor(x => x.CustomerId)
            .GreaterThan(0).When(x => x.CustomerId.HasValue)
            .WithMessage("CustomerId must be greater than 0.");

        RuleFor(x => x.MinOrderValue)
            .GreaterThanOrEqualTo(0).When(x => x.MinOrderValue.HasValue)
            .WithMessage("MinOrderValue must be greater than or equal to 0.");

        RuleFor(x => x.MaxOrderValue)
            .GreaterThanOrEqualTo(0).When(x => x.MaxOrderValue.HasValue)
            .WithMessage("MaxOrderValue must be greater than or equal to 0.");

        RuleFor(x => x)
            .Must(x => !x.MinOrderValue.HasValue ||
                       !x.MaxOrderValue.HasValue ||
                       x.MaxOrderValue >= x.MinOrderValue)
            .WithName("OrderValueRange")
            .WithMessage("MaxOrderValue must be greater than or equal to MinOrderValue.");

        RuleFor(x => x)
            .Must(x => !x.StartDate.HasValue ||
                       !x.EndDate.HasValue ||
                       x.StartDate.Value <= x.EndDate.Value)
            .WithName("DateRange")
            .WithMessage("EndDate must be greater than or equal to StartDate.");

        RuleFor(x => x.SortBy)
            .Must(value => string.IsNullOrWhiteSpace(value) ||
                           AllowedSortFields.Contains(value, StringComparer.OrdinalIgnoreCase))
            .WithMessage("SortBy must be one of: id, customerId, orderValue, orderDate.");

        RuleFor(x => x.SortOrder)
            .Must(value => string.IsNullOrWhiteSpace(value) ||
                           AllowedSortOrders.Contains(value, StringComparer.OrdinalIgnoreCase))
            .WithMessage("SortOrder must be 'asc' or 'desc'.");
    }
}
