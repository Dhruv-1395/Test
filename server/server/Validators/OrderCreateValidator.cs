using FluentValidation;
using server.DTOs;

namespace server.Validators;

public class OrderCreateValidator : AbstractValidator<OrderCreateDto>
{
    public OrderCreateValidator()
    {
        RuleFor(x => x.CustomerId)
            .GreaterThan(0).WithMessage("CustomerId must be greater than 0.");

        RuleFor(x => x.OrderValue)
            .GreaterThan(0).WithMessage("OrderValue must be greater than 0.");

        RuleFor(x => x.OrderDate)
            .NotEmpty().WithMessage("OrderDate is required.")
            .Must(date => date != default)
            .WithMessage("OrderDate must be a valid date.")
            .Must(date => date.Year >= 1900)
            .WithMessage("OrderDate must be a valid, realistic date.");
    }
}
