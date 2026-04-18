using Microsoft.EntityFrameworkCore;
using SupplierProduct.Domain.Entities;

namespace SupplierProduct.Infrastructure.Persistence;

public static class AppDbContextSeed
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (!context.Suppliers.Any())
        {
            var suppliers = new List<Supplier>();
            for (int i = 1; i <= 15; i++)
            {
                suppliers.Add(Supplier.Create(
                    $"Tedarikçi {i}", 
                    $"tedarikci{i}@example.com", 
                    $"+90 555 000 {i:D4}", 
                    $"{i}. Cadde, İstanbul"
                ));
            }
            await context.Suppliers.AddRangeAsync(suppliers);
            await context.SaveChangesAsync();
        }

        if (!context.Products.Any())
        {
            var suppliersList = await context.Suppliers.ToListAsync();
            var products = new List<Product>();
            var random = new Random();

            for (int i = 1; i <= 15; i++)
            {
                var randomSupplier = suppliersList[random.Next(suppliersList.Count)];
                products.Add(Product.Create(
                    $"Ürün {i}", 
                    random.Next(10, 1000) + 0.99m, 
                    random.Next(5, 500), 
                    $"Ürün {i} açıklaması.", 
                    "Genel", 
                    randomSupplier.Id
                ));
            }
            await context.Products.AddRangeAsync(products);
            await context.SaveChangesAsync();
        }

        if (!context.Users.Any())
        {
            var testUser = User.Create(
                "test1@gmail.com",
                "123456", // Şimdilik plain text, Login de plain check yapıyor
                "Test Admin",
                "Admin"
            );
            await context.Users.AddAsync(testUser);
            await context.SaveChangesAsync();
        }
    }
}
