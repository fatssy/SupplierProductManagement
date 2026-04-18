using SupplierProduct.Domain.Common;

namespace SupplierProduct.Domain.Entities;

public class User : BaseEntity
{
    public string Email { get; private set; } = default!;
    public string PasswordHash { get; private set; } = default!;
    public string FullName { get; private set; } = default!;
    public string Role { get; private set; } = "Admin";

    private User() { }

    public static User Create(string email, string passwordHash, string fullName, string role = "Admin")
    {
        return new User
        {
            Email = email.ToLower().Trim(),
            PasswordHash = passwordHash,
            FullName = fullName.Trim(),
            Role = role
        };
    }
}
