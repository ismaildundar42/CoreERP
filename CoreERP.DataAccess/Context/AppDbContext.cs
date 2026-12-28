using CoreERP.Entity.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.DataAccess.Context
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // Lookup Tabloları
        public DbSet<AccountType> AccountTypes  { get; set; }
        public DbSet<StockMovementType> StockMovementTypes  { get; set; }
        public DbSet<OrderStatus> OrderStatuses  { get; set; }

        // Ana Kartlar
        public DbSet<Account> Accounts  { get; set; }
        public DbSet<Product> Products  { get; set; }
        public DbSet<Warehouse> Warehouses  { get; set; }

        // Hareket / İşlem Tabloları
        public DbSet<StockBalance> StockBalances  { get; set; }
        public DbSet<StockMovement> StockMovements  { get; set; }
        public DbSet<Order> Orders  { get; set; }
        public DbSet<OrderItem> OrderItems  { get; set; }

        // Kimlik / Yetki Tabloları
        public DbSet<Role> Roles { get; set; }
        public DbSet<User> Users { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // --- LOOKUP TABLOLARI ---
            modelBuilder.Entity<AccountType>(entity =>
            {
                entity.HasKey(x => x.AccountTypeId);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(50);

                entity.HasData(
                    new AccountType { AccountTypeId = 1, Name = "Müşteri" },
                    new AccountType { AccountTypeId = 2, Name = "Tedarikçi" }
                );
            });

            modelBuilder.Entity<StockMovementType>(entity =>
            {
                entity.HasKey(x => x.StockMovementTypeId);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(50);

                entity.HasData(
                    new StockMovementType { StockMovementTypeId = 1, Name = "Satın Alma Girişi", IsIncoming = true },
                    new StockMovementType { StockMovementTypeId = 2, Name = "Satış Çıkışı", IsIncoming = false },
                    new StockMovementType { StockMovementTypeId = 3, Name = "Sayım Fazlası", IsIncoming = true },
                    new StockMovementType { StockMovementTypeId = 4, Name = "Sayım Eksiği", IsIncoming = false }
                );
            });

            modelBuilder.Entity<OrderStatus>(entity =>
            {
                entity.HasKey(x => x.OrderStatusId);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(50);

                entity.HasData(
                    new OrderStatus { OrderStatusId = 1, Name = "Beklemede", SortOrder = 1 },
                    new OrderStatus { OrderStatusId = 2, Name = "Onaylandı", SortOrder = 2 },
                    new OrderStatus { OrderStatusId = 3, Name = "Tamamlandı", SortOrder = 3 },
                    new OrderStatus { OrderStatusId = 4, Name = "İptal", SortOrder = 4 }
                );
            });

            // --- ANA KARTLAR ---
            modelBuilder.Entity<Account>(entity =>
            {
                entity.HasKey(x => x.AccountId);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(150);
                entity.Property(x => x.Phone).HasMaxLength(30);
                entity.Property(x => x.Email).HasMaxLength(100);

                entity.HasOne(x => x.AccountType)
                      .WithMany(x => x.Accounts)
                      .HasForeignKey(x => x.AccountTypeId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasKey(x => x.ProductId);
                entity.Property(x => x.Code).IsRequired().HasMaxLength(50);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(150);
                entity.Property(x => x.UnitPrice).HasPrecision(18, 2);

                entity.HasIndex(x => x.Code).IsUnique();
            });

            modelBuilder.Entity<Warehouse>(entity =>
            {
                entity.HasKey(x => x.WarehouseId);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(100);
                entity.Property(x => x.Location).HasMaxLength(200);
            });

            // --- HAREKET / İŞLEM TABLOLARI ---
            modelBuilder.Entity<StockBalance>(entity =>
            {
                entity.HasKey(x => x.StockBalanceId);
                entity.Property(x => x.Quantity).HasPrecision(18, 2);
                entity.Property(x => x.RowVersion).IsRowVersion();

                // Bir ürün aynı depoda sadece 1 bakiye satırına sahip olabilir
                entity.HasIndex(x => new { x.ProductId, x.WarehouseId }).IsUnique();

                entity.HasOne(x => x.Product)
                      .WithMany(x => x.StockBalances)
                      .HasForeignKey(x => x.ProductId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(x => x.Warehouse)
                      .WithMany(x => x.StockBalances)
                      .HasForeignKey(x => x.WarehouseId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<StockMovement>(entity =>
            {
                entity.HasKey(x => x.StockMovementId);
                entity.Property(x => x.Quantity).HasPrecision(18, 2);
                entity.Property(x => x.Description).HasMaxLength(250);

                entity.HasOne(x => x.Product)
                      .WithMany(x => x.StockMovements)
                      .HasForeignKey(x => x.ProductId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(x => x.Warehouse)
                      .WithMany(x => x.StockMovements)
                      .HasForeignKey(x => x.WarehouseId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(x => x.StockMovementType)
                      .WithMany(x => x.StockMovements)
                      .HasForeignKey(x => x.StockMovementTypeId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(x => x.Order)
                      .WithMany(x => x.StockMovements)
                      .HasForeignKey(x => x.OrderId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Order>(entity =>
            {
                entity.HasKey(x => x.OrderId);
                entity.Property(x => x.OrderNumber).IsRequired().HasMaxLength(50);
                entity.Property(x => x.TotalAmount).HasPrecision(18, 2);

                entity.HasIndex(x => x.OrderNumber).IsUnique();

                entity.HasOne(x => x.Account)
                      .WithMany(x => x.Orders)
                      .HasForeignKey(x => x.AccountId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(x => x.Warehouse)
                      .WithMany(x => x.Orders)
                      .HasForeignKey(x => x.WarehouseId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(x => x.OrderStatus)
                      .WithMany(x => x.Orders)
                      .HasForeignKey(x => x.OrderStatusId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.HasKey(x => x.OrderItemId);
                entity.Property(x => x.Quantity).HasPrecision(18, 2);
                entity.Property(x => x.UnitPrice).HasPrecision(18, 2);

                entity.HasOne(x => x.Order)
                      .WithMany(x => x.Items)
                      .HasForeignKey(x => x.OrderId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(x => x.Product)
                      .WithMany(x => x.OrderItems)
                      .HasForeignKey(x => x.ProductId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // --- KİMLİK / YETKİ TABLOLARI ---
            modelBuilder.Entity<Role>(entity =>
            {
                entity.HasKey(x => x.RoleId);
                entity.Property(x => x.Name).IsRequired().HasMaxLength(50);

                entity.HasData(
                    new Role { RoleId = 1, Name = "Admin" },
                    new Role { RoleId = 2, Name = "User" }
                );
            });

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(x => x.UserId);
                entity.Property(x => x.FullName).IsRequired().HasMaxLength(100);
                entity.Property(x => x.Email).IsRequired().HasMaxLength(150);
                entity.Property(x => x.PasswordHash).IsRequired().HasMaxLength(250);

                entity.HasIndex(x => x.Email).IsUnique();

                entity.HasOne(x => x.Role)
                      .WithMany(x => x.Users)
                      .HasForeignKey(x => x.RoleId)
                      .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
