using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Application.DTOs.Suppliers;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Suppliers.Queries.GetSupplierById;

public record GetSupplierByIdQuery(Guid Id) : IRequest<SupplierDetailDto>;

public class GetSupplierByIdQueryHandler : IRequestHandler<GetSupplierByIdQuery, SupplierDetailDto>
{
    private readonly IUnitOfWork _uow;

    public GetSupplierByIdQueryHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<SupplierDetailDto> Handle(GetSupplierByIdQuery request, CancellationToken cancellationToken)
    {
        var supplier = await _uow.Suppliers.GetByIdWithProductsAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Supplier), request.Id);

        var products = supplier.Products.Select(p => new ProductDto(
            p.Id, p.Name, p.Description, p.Price, p.Stock,
            p.Category, p.SupplierId, supplier.Name,
            p.CreatedAt, p.UpdatedAt));

        return new SupplierDetailDto(
            supplier.Id, supplier.Name, supplier.Email, supplier.Phone,
            supplier.Address, products, supplier.CreatedAt, supplier.UpdatedAt);
    }
}
