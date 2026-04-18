namespace SupplierProduct.Application.DTOs.Products;

public record ProductDto(
    Guid Id,
    string Name,
    string? Description,
    decimal Price,
    int Stock,
    string? Category,
    Guid? SupplierId,
    string? SupplierName,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record CreateProductRequest(
    string Name,
    string? Description,
    decimal Price,
    int Stock,
    string? Category,
    Guid? SupplierId
);

public record UpdateProductRequest(
    string Name,
    string? Description,
    decimal Price,
    int Stock,
    string? Category,
    Guid? SupplierId
);

public record ProductCsvRow
{
    public string Name { get; set; } = default!;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string? Category { get; set; }
    public string? SupplierEmail { get; set; }
}
