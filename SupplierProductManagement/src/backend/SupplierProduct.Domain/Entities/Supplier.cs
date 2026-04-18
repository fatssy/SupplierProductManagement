using SupplierProduct.Domain.Common;
using SupplierProduct.Domain.Exceptions;

namespace SupplierProduct.Domain.Entities;

public class Supplier : BaseEntity
{
    public string Name { get; private set; } = default!;
    public string Email { get; private set; } = default!;
    public string? Phone { get; private set; }
    public string? Address { get; private set; }

    private readonly List<Product> _products = new();
    public IReadOnlyCollection<Product> Products => _products.AsReadOnly();

    private Supplier() { }

    public static Supplier Create(string name, string email, string? phone = null, string? address = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Supplier name is required.");

        if (string.IsNullOrWhiteSpace(email) || !IsValidEmail(email))
            throw new DomainException("A valid email address is required for suppliers.");

        return new Supplier
        {
            Name = name.Trim(),
            Email = email.Trim().ToLowerInvariant(),
            Phone = phone?.Trim(),
            Address = address?.Trim()
        };
    }

    public void Update(string name, string email, string? phone, string? address)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Supplier name is required.");

        if (string.IsNullOrWhiteSpace(email) || !IsValidEmail(email))
            throw new DomainException("A valid email address is required.");

        Name = name.Trim();
        Email = email.Trim().ToLowerInvariant();
        Phone = phone?.Trim();
        Address = address?.Trim();
        SetUpdatedAt();
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            var addr = new System.Net.Mail.MailAddress(email);
            return addr.Address == email.Trim().ToLowerInvariant();
        }
        catch { return false; }
    }
}
