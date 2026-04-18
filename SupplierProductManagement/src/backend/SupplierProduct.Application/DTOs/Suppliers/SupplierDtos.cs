using SupplierProduct.Application.DTOs.Products;

namespace SupplierProduct.Application.DTOs.Suppliers;

public record SupplierDto(
    Guid Id,
    string Name,
    string Email,
    string? Phone,
    string? Address,
    int ProductCount,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record SupplierDetailDto(
    Guid Id,
    string Name,
    string Email,
    string? Phone,
    string? Address,
    IEnumerable<ProductDto> Products,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record CreateSupplierRequest(
    string Name,
    string Email,
    string? Phone,
    string? Address
);

public record UpdateSupplierRequest(
    string Name,
    string Email,
    string? Phone,
    string? Address
);

public record SupplierCsvRow
{
    public string Name { get; set; } = default!;
    public string Email { get; set; } = default!;
    public string? Phone { get; set; }
    public string? Address { get; set; }
}
