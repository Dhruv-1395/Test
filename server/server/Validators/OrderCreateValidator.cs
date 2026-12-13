using FluentValidation;
using server.DTOs;

namespace server.Validators;

public class OrderCreateValidator : AbstractValidator<OrderCreateDto>
{
    public OrderCreateValidator()
    {
        RuleFor(x => x.CustomerId)
            .GreaterThan(0).WithMessage("CustomerId must be greater than 0.");

        RuleFor(x => x.OrderDate)
            .NotEmpty().WithMessage("OrderDate is required.")
            .Must(date => date != default)
            .WithMessage("OrderDate must be a valid date.")
            .Must(date => date.Year >= 1900)
            .WithMessage("OrderDate must be a valid, realistic date.");

        RuleFor(x => x.Items)
            .NotNull().WithMessage("Items is required.")
            .NotEmpty().WithMessage("At least one product must be selected.");

        RuleForEach(x => x.Items)
            .SetValidator(new OrderItemCreateValidator())
            .When(x => x.Items is not null);

        RuleFor(x => x.Items)
            .Must(items => items
                .Select(item => item.ProductId)
                .Distinct()
                .Count() == items.Count)
            .WithMessage(
                "The same product cannot be selected twice; increase its quantity instead.")
            .When(x => x.Items is not null);
    }
}
