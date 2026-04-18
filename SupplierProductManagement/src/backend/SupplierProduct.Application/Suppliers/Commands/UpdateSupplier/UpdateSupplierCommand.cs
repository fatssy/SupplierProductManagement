using FluentValidation;
using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Suppliers;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Suppliers.Commands.UpdateSupplier;

public record UpdateSupplierCommand(
    Guid Id,
    string Name,
    string Email,
    string? Phone,
    string? Address
) : IRequest<SupplierDto>;

public class UpdateSupplierCommandValidator : AbstractValidator<UpdateSupplierCommand>
{
    public UpdateSupplierCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(320);
        RuleFor(x => x.Phone).MaximumLength(50).When(x => x.Phone is not null);
        RuleFor(x => x.Address).MaximumLength(500).When(x => x.Address is not null);
    }
}

public class UpdateSupplierCommandHandler : IRequestHandler<UpdateSupplierCommand, SupplierDto>
{
    private readonly IUnitOfWork _uow;

    public UpdateSupplierCommandHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<SupplierDto> Handle(UpdateSupplierCommand request, CancellationToken cancellationToken)
    {
        var supplier = await _uow.Suppliers.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Supplier), request.Id);

        var emailExists = await _uow.Suppliers.EmailExistsAsync(request.Email, request.Id, cancellationToken);
        if (emailExists)
            throw new DomainException($"A supplier with email '{request.Email}' already exists.");

        supplier.Update(request.Name, request.Email, request.Phone, request.Address);
        _uow.Suppliers.Update(supplier);
        await _uow.SaveChangesAsync(cancellationToken);

        return new SupplierDto(supplier.Id, supplier.Name, supplier.Email,
            supplier.Phone, supplier.Address, supplier.Products.Count,
            supplier.CreatedAt, supplier.UpdatedAt);
    }
}
