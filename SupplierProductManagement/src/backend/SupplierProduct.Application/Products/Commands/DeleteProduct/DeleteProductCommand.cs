using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Products.Commands.DeleteProduct;

public record DeleteProductCommand(Guid Id) : IRequest;

public class DeleteProductCommandHandler : IRequestHandler<DeleteProductCommand>
{
    private readonly IUnitOfWork _uow;

    public DeleteProductCommandHandler(IUnitOfWork uow) => _uow = uow;

    public async Task Handle(DeleteProductCommand request, CancellationToken cancellationToken)
    {
        var product = await _uow.Products.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Product), request.Id);

        _uow.Products.Remove(product);
        await _uow.SaveChangesAsync(cancellationToken);
    }
}
