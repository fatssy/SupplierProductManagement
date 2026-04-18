using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Products.Queries.GetProductById;

public record GetProductByIdQuery(Guid Id) : IRequest<ProductDto>;

public class GetProductByIdQueryHandler : IRequestHandler<GetProductByIdQuery, ProductDto>
{
    private readonly IUnitOfWork _uow;

    public GetProductByIdQueryHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<ProductDto> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
    {
        var product = await _uow.Products.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Product), request.Id);

        return new ProductDto(
            product.Id, product.Name, product.Description, product.Price,
            product.Stock, product.Category, product.SupplierId,
            product.Supplier?.Name, product.CreatedAt, product.UpdatedAt);
    }
}
