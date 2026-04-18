using SupplierProduct.Domain.Common;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Domain.Entities;

public class Product : BaseEntity
{
    public string Name { get; private set; } = default!;
    public string? Description { get; private set; }
    public decimal Price { get; private set; }
    public int Stock { get; private set; }
    public string? Category { get; private set; }

    public Guid? SupplierId { get; private set; }
    public Supplier? Supplier { get; private set; }

    private Product() { }

    public static Product Create(string name, decimal price, int stock,
        string? description = null, string? category = null, Guid? supplierId = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Product name is required.");

        if (price < 0)
            throw new DomainException("Price cannot be negative.");

        if (stock < 0)
            throw new DomainException("Stock cannot be negative.");

        return new Product
        {
            Name = name.Trim(),
            Description = description?.Trim(),
            Price = price,
            Stock = stock,
            Category = category?.Trim(),
            SupplierId = supplierId
        };
    }

    public void Update(string name, decimal price, int stock,
        string? description, string? category, Guid? supplierId)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Product name is required.");

        if (price < 0)
            throw new DomainException("Price cannot be negative.");

        Name = name.Trim();
        Description = description?.Trim();
        Price = price;
        Stock = stock;
        Category = category?.Trim();
        SupplierId = supplierId;
        SetUpdatedAt();
    }
}
