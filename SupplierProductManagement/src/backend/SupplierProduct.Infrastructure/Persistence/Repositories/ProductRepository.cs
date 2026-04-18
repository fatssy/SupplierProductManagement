using Microsoft.EntityFrameworkCore;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Domain.Entities;
using SupplierProduct.Shared.Results;
using System.Linq.Dynamic.Core;

namespace SupplierProduct.Infrastructure.Persistence.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly AppDbContext _ctx;

    public ProductRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<Product?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _ctx.Products.Include(p => p.Supplier).FirstOrDefaultAsync(p => p.Id == id, ct);

    public async Task<SupplierProduct.Shared.Results.PagedResult<Product>> GetPagedAsync(int page, int pageSize, string? search,
        string? filterLogic, Dictionary<string, string>? filters,
        string? sortColumn, string? sortDirection, CancellationToken ct = default)
    {
        var query = _ctx.Products.Include(p => p.Supplier).AsQueryable();

        // Search
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(p =>
                p.Name.Contains(search) ||
                (p.Description != null && p.Description.Contains(search)) ||
                (p.Category != null && p.Category.Contains(search)) ||
                (p.Supplier != null && p.Supplier.Name.Contains(search)));

        // Advanced filters (AND/OR logic)
        if (filters is { Count: > 0 })
        {
            bool isAnd = filterLogic?.ToUpperInvariant() == "AND";
            if (isAnd)
            {
                foreach (var (key, value) in filters)
                    query = ApplyFilter(query, key, value);
            }
            else
            {
                // OR: we materialise individual predicates and union
                var ids = new HashSet<Guid>();
                foreach (var (key, value) in filters)
                {
                    var filtered = ApplyFilter(query, key, value);
                    var resultIds = await filtered.Select(p => p.Id).ToListAsync(ct);
                    ids.UnionWith(resultIds);
                }
                query = query.Where(p => ids.Contains(p.Id));
            }
        }

        // Sort
        var validColumns = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            { "Name", "Price", "Stock", "Category", "CreatedAt" };
        var col = validColumns.Contains(sortColumn ?? "") ? sortColumn! : "CreatedAt";
        var dir = sortDirection?.ToLowerInvariant() == "asc" ? "ASC" : "DESC";
        query = query.OrderBy($"{col} {dir}");

        var total = await query.CountAsync(ct);
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        return new SupplierProduct.Shared.Results.PagedResult<Product>
        {
            Items = items,
            TotalCount = total,
            Page = page,
            PageSize = pageSize
        };
    }

    private static IQueryable<Product> ApplyFilter(IQueryable<Product> q, string key, string value)
        => key.ToLowerInvariant() switch
        {
            "name" => q.Where(p => p.Name.Contains(value)),
            "category" => q.Where(p => p.Category != null && p.Category.Contains(value)),
            "supplierid" when Guid.TryParse(value, out var sid) => q.Where(p => p.SupplierId == sid),
            "minprice" when decimal.TryParse(value, out var min) => q.Where(p => p.Price >= min),
            "maxprice" when decimal.TryParse(value, out var max) => q.Where(p => p.Price <= max),
            _ => q
        };

    public async Task<IEnumerable<Product>> GetAllAsync(CancellationToken ct = default)
        => await _ctx.Products.Include(p => p.Supplier).ToListAsync(ct);

    public async Task<IEnumerable<Product>> GetTopAsync(int count, CancellationToken ct = default)
        => await _ctx.Products.Include(p => p.Supplier)
            .OrderByDescending(p => p.CreatedAt).Take(count).ToListAsync(ct);

    public async Task AddAsync(Product product, CancellationToken ct = default)
        => await _ctx.Products.AddAsync(product, ct);

    public async Task AddRangeAsync(IEnumerable<Product> products, CancellationToken ct = default)
        => await _ctx.Products.AddRangeAsync(products, ct);

    public void Update(Product product) => _ctx.Products.Update(product);
    public void Remove(Product product) => _ctx.Products.Remove(product);

    public async Task<bool> ExistsAsync(Guid id, CancellationToken ct = default)
        => await _ctx.Products.AnyAsync(p => p.Id == id, ct);
}
