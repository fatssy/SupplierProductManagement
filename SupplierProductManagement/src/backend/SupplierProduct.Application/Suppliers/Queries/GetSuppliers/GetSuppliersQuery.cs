using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Suppliers;
using SupplierProduct.Shared.Results;

namespace SupplierProduct.Application.Suppliers.Queries.GetSuppliers;

public record GetSuppliersQuery(
    int Page = 1,
    int PageSize = 10,
    string? Search = null,
    string? FilterLogic = "OR",
    Dictionary<string, string>? Filters = null,
    string? SortColumn = "CreatedAt",
    string? SortDirection = "desc"
) : IRequest<PagedResult<SupplierDto>>;

public class GetSuppliersQueryHandler : IRequestHandler<GetSuppliersQuery, PagedResult<SupplierDto>>
{
    private readonly IUnitOfWork _uow;

    public GetSuppliersQueryHandler(IUnitOfWork uow) => _uow = uow;

    public async Task<PagedResult<SupplierDto>> Handle(GetSuppliersQuery request, CancellationToken cancellationToken)
    {
        var paged = await _uow.Suppliers.GetPagedAsync(
            request.Page, request.PageSize, request.Search,
            request.FilterLogic, request.Filters,
            request.SortColumn, request.SortDirection, cancellationToken);

        return new PagedResult<SupplierDto>
        {
            Items = paged.Items.Select(s => new SupplierDto(
                s.Id, s.Name, s.Email, s.Phone, s.Address,
                s.Products.Count, s.CreatedAt, s.UpdatedAt)),
            TotalCount = paged.TotalCount,
            Page = paged.Page,
            PageSize = paged.PageSize
        };
    }
}
