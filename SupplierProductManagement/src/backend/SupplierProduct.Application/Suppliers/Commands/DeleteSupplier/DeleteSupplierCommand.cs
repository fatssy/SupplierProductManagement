using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Suppliers.Commands.DeleteSupplier;

public record DeleteSupplierCommand(Guid Id) : IRequest;

public class DeleteSupplierCommandHandler : IRequestHandler<DeleteSupplierCommand>
{
    private readonly IUnitOfWork _uow;

    public DeleteSupplierCommandHandler(IUnitOfWork uow) => _uow = uow;

    public async Task Handle(DeleteSupplierCommand request, CancellationToken cancellationToken)
    {
        var supplier = await _uow.Suppliers.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Supplier), request.Id);

        _uow.Suppliers.Remove(supplier);
        await _uow.SaveChangesAsync(cancellationToken);
    }
}
