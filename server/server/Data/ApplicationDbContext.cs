using Microsoft.EntityFrameworkCore;
using server.Models;

namespace server.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products => Set<Product>();

    public DbSet<Category> Categories => Set<Category>();

    public DbSet<ProductCategory> ProductCategories => Set<ProductCategory>();

    public DbSet<Order> Orders => Set<Order>();

    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        ConfigureProduct(modelBuilder);
        ConfigureCategory(modelBuilder);
        ConfigureProductCategory(modelBuilder);
        ConfigureOrder(modelBuilder);
        ConfigureOrderItem(modelBuilder);
    }

    private static void ConfigureProduct(ModelBuilder modelBuilder)
    {
        var product = modelBuilder.Entity<Product>();

        product.Property(p => p.Name)
            .IsRequired()
            .HasMaxLength(100);

        product.Property(p => p.Description)
            .IsRequired()
            .HasMaxLength(500);

        product.Property(p => p.Price)
            .HasPrecision(18, 2);

        // Supports product name filtering / sorting.
        product.HasIndex(p => p.Name);

        // Supports default "newest first" ordering.
        product.HasIndex(p => p.CreatedAt);
    }

    private static void ConfigureCategory(ModelBuilder modelBuilder)
    {
        var category = modelBuilder.Entity<Category>();

        category.Property(c => c.Name)
            .IsRequired()
            .HasMaxLength(100);

        category.Property(c => c.Description)
            .HasMaxLength(500);

        // Category names must be unique at the database level.
        category.HasIndex(c => c.Name)
            .IsUnique();
    }

    private static void ConfigureProductCategory(ModelBuilder modelBuilder)
    {
        var productCategory = modelBuilder.Entity<ProductCategory>();

        productCategory.HasKey(pc => new { pc.ProductId, pc.CategoryId });

        productCategory
            .HasOne(pc => pc.Product)
            .WithMany(p => p.ProductCategories)
            .HasForeignKey(pc => pc.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        productCategory
            .HasOne(pc => pc.Category)
            .WithMany(c => c.ProductCategories)
            .HasForeignKey(pc => pc.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    private static void ConfigureOrder(ModelBuilder modelBuilder)
    {
        var order = modelBuilder.Entity<Order>();

        order.Property(o => o.OrderValue)
            .HasPrecision(18, 2);

        // Supports filtering and "latest per customer" queries.
        order.HasIndex(o => o.CustomerId);

        // Supports date range filtering and sorting.
        order.HasIndex(o => o.OrderDate);
    }

    private static void ConfigureOrderItem(ModelBuilder modelBuilder)
    {
        var orderItem = modelBuilder.Entity<OrderItem>();

        orderItem.Property(item => item.ProductName)
            .IsRequired()
            .HasMaxLength(100);

        orderItem.Property(item => item.UnitPrice)
            .HasPrecision(18, 2);

        // Order items die with their order.
        orderItem
            .HasOne(item => item.Order)
            .WithMany(order => order.Items)
            .HasForeignKey(item => item.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        // Keep order history: a product referenced by an order cannot be removed.
        orderItem
            .HasOne<Product>()
            .WithMany()
            .HasForeignKey(item => item.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        orderItem.HasIndex(item => item.OrderId);
        orderItem.HasIndex(item => item.ProductId);
    }
}
