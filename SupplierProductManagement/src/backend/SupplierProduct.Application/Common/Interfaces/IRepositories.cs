using SupplierProduct.Domain.Entities;
using SupplierProduct.Shared.Results;

namespace SupplierProduct.Application.Common.Interfaces;

public interface IProductRepository
{
    Task<Product?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<Product>> GetPagedAsync(int page, int pageSize, string? search,
        string? filterLogic, Dictionary<string, string>? filters,
        string? sortColumn, string? sortDirection, CancellationToken ct = default);
    Task<IEnumerable<Product>> GetAllAsync(CancellationToken ct = default);
    Task<IEnumerable<Product>> GetTopAsync(int count, CancellationToken ct = default);
    Task AddAsync(Product product, CancellationToken ct = default);
    Task AddRangeAsync(IEnumerable<Product> products, CancellationToken ct = default);
    void Update(Product product);
    void Remove(Product product);
    Task<bool> ExistsAsync(Guid id, CancellationToken ct = default);
}

public interface ISupplierRepository
{
    Task<Supplier?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<Supplier?> GetByIdWithProductsAsync(Guid id, CancellationToken ct = default);
    Task<PagedResult<Supplier>> GetPagedAsync(int page, int pageSize, string? search,
        string? filterLogic, Dictionary<string, string>? filters,
        string? sortColumn, string? sortDirection, CancellationToken ct = default);
    Task<IEnumerable<Supplier>> GetAllAsync(CancellationToken ct = default);
    Task<IEnumerable<Supplier>> GetTopAsync(int count, CancellationToken ct = default);
    Task AddAsync(Supplier supplier, CancellationToken ct = default);
    Task AddRangeAsync(IEnumerable<Supplier> suppliers, CancellationToken ct = default);
    void Update(Supplier supplier);
    void Remove(Supplier supplier);
    Task<bool> EmailExistsAsync(string email, Guid? excludeId = null, CancellationToken ct = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken ct = default);
}

public interface IUnitOfWork
{
    IProductRepository Products { get; }
    ISupplierRepository Suppliers { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
