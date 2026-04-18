using FluentValidation;
using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Suppliers;
using SupplierProduct.Domain.Entities;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Suppliers.Commands.CreateSupplier;

public record CreateSupplierCommand(
    string Name,
    string Email,
    string? Phone,
    string? Address
) : IRequest<SupplierDto>;

public class CreateSupplierCommandValidator : AbstractValidator<CreateSupplierCommand>
{
    public CreateSupplierCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(320);
        RuleFor(x => x.Phone).MaximumLength(50).When(x => x.Phone is not null);
        RuleFor(x => x.Address).MaximumLength(500).When(x => x.Address is not null);
    }
}

public class CreateSupplierCommandHandler : IRequestHandler<CreateSupplierCommand, SupplierDto>
{
    private readonly IUnitOfWork _uow;

    public CreateSupplierCommandHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<SupplierDto> Handle(CreateSupplierCommand request, CancellationToken cancellationToken)
    {
        var emailExists = await _uow.Suppliers.EmailExistsAsync(request.Email, null, cancellationToken);
        if (emailExists)
            throw new DomainException($"A supplier with email '{request.Email}' already exists.");

        var supplier = Supplier.Create(request.Name, request.Email, request.Phone, request.Address);
        await _uow.Suppliers.AddAsync(supplier, cancellationToken);
        await _uow.SaveChangesAsync(cancellationToken);

        return new SupplierDto(supplier.Id, supplier.Name, supplier.Email,
            supplier.Phone, supplier.Address, 0, supplier.CreatedAt, supplier.UpdatedAt);
    }
}
