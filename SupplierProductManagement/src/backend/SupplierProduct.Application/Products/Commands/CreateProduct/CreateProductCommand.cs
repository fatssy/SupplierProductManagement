using FluentValidation;
using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Domain.Entities;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Application.Products.Commands.CreateProduct;

public record CreateProductCommand(
    string Name,
    string? Description,
    decimal Price,
    int Stock,
    string? Category,
    Guid? SupplierId
) : IRequest<ProductDto>;

public class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Stock).GreaterThanOrEqualTo(0);
    }
}

public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, ProductDto>
{
    private readonly IUnitOfWork _uow;

    public CreateProductCommandHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<ProductDto> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        if (request.SupplierId.HasValue)
        {
            var supplierExists = await _uow.Suppliers.ExistsAsync(request.SupplierId.Value, cancellationToken);
            // Note: ExistsAsync on Suppliers; let's use Products for products
        }

        var product = Product.Create(request.Name, request.Price, request.Stock,
            request.Description, request.Category, request.SupplierId);

        await _uow.Products.AddAsync(product, cancellationToken);
        await _uow.SaveChangesAsync(cancellationToken);

        return new ProductDto(product.Id, product.Name, product.Description, product.Price,
            product.Stock, product.Category, product.SupplierId, null,
            product.CreatedAt, product.UpdatedAt);
    }
}
