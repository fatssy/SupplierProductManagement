using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Infrastructure.Persistence.Repositories;

namespace SupplierProduct.Infrastructure.Persistence;

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _ctx;

    public UnitOfWork(AppDbContext ctx)
    {
        _ctx = ctx;
        Products = new ProductRepository(ctx);
        Suppliers = new SupplierRepository(ctx);
    }

    public IProductRepository Products { get; }
    public ISupplierRepository Suppliers { get; }

    public async Task<int> SaveChangesAsync(CancellationToken ct = default)
        => await _ctx.SaveChangesAsync(ct);
}
