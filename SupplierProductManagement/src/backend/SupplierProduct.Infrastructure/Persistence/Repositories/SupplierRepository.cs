using Microsoft.EntityFrameworkCore;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Domain.Entities;
using SupplierProduct.Shared.Results;

namespace SupplierProduct.Infrastructure.Persistence.Repositories;

public class SupplierRepository : ISupplierRepository
{
    private readonly AppDbContext _ctx;

    public SupplierRepository(AppDbContext ctx) => _ctx = ctx;

    public async Task<Supplier?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await _ctx.Suppliers.FirstOrDefaultAsync(s => s.Id == id, ct);

    public async Task<Supplier?> GetByIdWithProductsAsync(Guid id, CancellationToken ct = default)
        => await _ctx.Suppliers.Include(s => s.Products)
            .FirstOrDefaultAsync(s => s.Id == id, ct);

    public async Task<PagedResult<Supplier>> GetPagedAsync(int page, int pageSize, string? search,
        string? filterLogic, Dictionary<string, string>? filters,
        string? sortColumn, string? sortDirection, CancellationToken ct = default)
    {
        var query = _ctx.Suppliers.Include(s => s.Products).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(s =>
                s.Name.Contains(search) ||
                s.Email.Contains(search) ||
                (s.Phone != null && s.Phone.Contains(search)) ||
                (s.Address != null && s.Address.Contains(search)));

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
                var ids = new HashSet<Guid>();
                foreach (var (key, value) in filters)
                {
                    var filtered = ApplyFilter(query, key, value);
                    var resultIds = await filtered.Select(s => s.Id).ToListAsync(ct);
                    ids.UnionWith(resultIds);
                }
                query = query.Where(s => ids.Contains(s.Id));
            }
        }

        var validColumns = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            { "Name", "Email", "CreatedAt" };
        var col = validColumns.Contains(sortColumn ?? "") ? sortColumn! : "CreatedAt";
        var dir = sortDirection?.ToLowerInvariant() == "asc" ? "ascending" : "descending";

        query = col switch
        {
            "Name" => dir == "ascending" ? query.OrderBy(s => s.Name) : query.OrderByDescending(s => s.Name),
            "Email" => dir == "ascending" ? query.OrderBy(s => s.Email) : query.OrderByDescending(s => s.Email),
            _ => dir == "ascending" ? query.OrderBy(s => s.CreatedAt) : query.OrderByDescending(s => s.CreatedAt)
        };

        var total = await query.CountAsync(ct);
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        return new PagedResult<Supplier>
        {
            Items = items,
            TotalCount = total,
            Page = page,
            PageSize = pageSize
        };
    }

    private static IQueryable<Supplier> ApplyFilter(IQueryable<Supplier> q, string key, string value)
        => key.ToLowerInvariant() switch
        {
            "name" => q.Where(s => s.Name.Contains(value)),
            "email" => q.Where(s => s.Email.Contains(value)),
            _ => q
        };

    public async Task<IEnumerable<Supplier>> GetAllAsync(CancellationToken ct = default)
        => await _ctx.Suppliers.Include(s => s.Products).ToListAsync(ct);

    public async Task<IEnumerable<Supplier>> GetTopAsync(int count, CancellationToken ct = default)
        => await _ctx.Suppliers.Include(s => s.Products)
            .OrderByDescending(s => s.CreatedAt).Take(count).ToListAsync(ct);

    public async Task AddAsync(Supplier supplier, CancellationToken ct = default)
        => await _ctx.Suppliers.AddAsync(supplier, ct);

    public async Task AddRangeAsync(IEnumerable<Supplier> suppliers, CancellationToken ct = default)
        => await _ctx.Suppliers.AddRangeAsync(suppliers, ct);

    public void Update(Supplier supplier) => _ctx.Suppliers.Update(supplier);
    public void Remove(Supplier supplier) => _ctx.Suppliers.Remove(supplier);

    public async Task<bool> ExistsAsync(Guid id, CancellationToken ct = default)
        => await _ctx.Suppliers.AnyAsync(s => s.Id == id, ct);

    public async Task<bool> EmailExistsAsync(string email, Guid? excludeId = null, CancellationToken ct = default)
        => await _ctx.Suppliers.AnyAsync(s =>
            s.Email == email.ToLowerInvariant() && (excludeId == null || s.Id != excludeId), ct);
}
