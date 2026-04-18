using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Shared.Results;

namespace SupplierProduct.Application.Products.Queries.GetProducts;

public record GetProductsQuery(
    int Page = 1,
    int PageSize = 10,
    string? Search = null,
    string? FilterLogic = "OR",
    Dictionary<string, string>? Filters = null,
    string? SortColumn = "CreatedAt",
    string? SortDirection = "desc"
) : IRequest<PagedResult<ProductDto>>;

public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, PagedResult<ProductDto>>
{
    private readonly IUnitOfWork _uow;

    public GetProductsQueryHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<PagedResult<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        var paged = await _uow.Products.GetPagedAsync(
            request.Page, request.PageSize, request.Search,
            request.FilterLogic, request.Filters,
            request.SortColumn, request.SortDirection, cancellationToken);

        return new PagedResult<ProductDto>
        {
            Items = paged.Items.Select(p => new ProductDto(
                p.Id, p.Name, p.Description, p.Price, p.Stock,
                p.Category, p.SupplierId, p.Supplier?.Name,
                p.CreatedAt, p.UpdatedAt)),
            TotalCount = paged.TotalCount,
            Page = paged.Page,
            PageSize = paged.PageSize
        };
    }
}
