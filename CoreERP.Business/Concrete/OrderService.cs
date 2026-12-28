using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.OrderDtos;
using CoreERP.DataAccess.UnitOfWork;
using CoreERP.Entity.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Concrete
{
    public class OrderService : IOrderService
    {
        private readonly IUnitOfWork _unitOfWork;

        public OrderService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<string?> TCreateAsync(CreateOrderDto dto)
        {
            if(dto.Items.Count == 0)
                return "Siparişte en az 1 ürün olmalıdır.";

            var order = new Order
            {
                OrderNumber = dto.OrderNumber,
                AccountId = dto.AccountId,
                WarehouseId = dto.WarehouseId,
                OrderStatusId = 1 // Beklemede
            };

            decimal totalAmount = 0;

            foreach(var x in dto.Items)
            {
                if(x.Quantity <=0)
                    return "Ürün miktarı 0'dan büyük olmalıdır.";

                var product = await _unitOfWork.Repository<Product>().GetByIdAsync(x.ProductId);
                if (product is null)
                    return $"Ürün bulunamadı. ProductId: {x.ProductId}";

                var balance = await _unitOfWork.Repository<StockBalance>()
                    .Query()
                    .FirstOrDefaultAsync(y => y.ProductId == x.ProductId && y.WarehouseId == dto.WarehouseId);

                if (balance is null || balance.Quantity < x.Quantity)
                    return $"Yetersiz stok: {product.Name}";

                // 1) Sipariş satırını oluştur (fiyatı o anki fiyattan kopyala)
                order.Items.Add(new OrderItem
                {
                    ProductId = product.ProductId,
                    Quantity = x.Quantity,
                    UnitPrice = product.UnitPrice
                });

                totalAmount += x.Quantity * product.UnitPrice;

                // 2) Stok bakiyesinden düş
                balance.Quantity -= x.Quantity;
                _unitOfWork.Repository<StockBalance>().Update(balance);

                // 3) Stok hareket defterine çıkış yaz (Order = order verince EF OrderId'yi otomatik doldurur)
                var movement = new StockMovement
                {
                    ProductId = product.ProductId,
                    WarehouseId = dto.WarehouseId,
                    StockMovementTypeId = 2, // Satış Çıkışı
                    Order = order,
                    Quantity = x.Quantity,
                    Description = $"{dto.OrderNumber} siparişi çıkışı"
                };

                await _unitOfWork.Repository<StockMovement>().AddAsync(movement);

            }
            order.TotalAmount = totalAmount;
            await _unitOfWork.Repository<Order>().AddAsync(order);

            // 4 tablo tek transaction'da yazılır!
            await _unitOfWork.SaveChangesAsync();
            return null;
        }

        public async Task<List<ResultOrderDto>> TGetAllAsync()
        {
            var orders = await _unitOfWork.Repository<Order>()
                .Query()
                .AsNoTracking()
                .Include(x => x.Account)
                .Include(x => x.Warehouse)
                .Include(x => x.OrderStatus)
                .Include(x => x.Items)
                .ThenInclude(y => y.Product)
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();

            return orders.Select(x => new ResultOrderDto
            {
                OrderId = x.OrderId,
                OrderNumber = x.OrderNumber,
                AccountId = x.AccountId,
                AccountName = x.Account.Name,
                WarehouseId = x.WarehouseId,
                WarehouseName = x.Warehouse.Name,
                OrderStatusId = x.OrderStatusId,
                OrderStatusName = x.OrderStatus.Name,
                TotalAmount = x.TotalAmount,
                CreatedAt = x.CreatedAt,
                Items = x.Items.Select(y => new ResultOrderItemDto
                {
                    OrderItemId = y.OrderItemId,
                    ProductId = y.ProductId,
                    ProductName = y.Product.Name,
                    Quantity = y.Quantity,
                    UnitPrice = y.UnitPrice,
                    LineTotal = y.Quantity * y.UnitPrice
                }).ToList()
            }).ToList();
        }

        public async Task<ResultOrderDto?> TGetByIdAsync(int id)
        {
            var order = await _unitOfWork.Repository<Order>()
                .Query()
                .AsNoTracking()
                .Include(x => x.Account)
                .Include(x => x.Warehouse)
                .Include(x => x.OrderStatus)
                .Include(x => x.Items)
                .ThenInclude(y => y.Product)
                .FirstOrDefaultAsync(x => x.OrderId == id);

            if (order is null)
                return null;

            return new ResultOrderDto
            {
                OrderId = order.OrderId,
                OrderNumber = order.OrderNumber,
                AccountId = order.AccountId,
                AccountName = order.Account.Name,
                WarehouseId = order.WarehouseId,
                WarehouseName = order.Warehouse.Name,
                OrderStatusId = order.OrderStatusId,
                OrderStatusName = order.OrderStatus.Name,
                TotalAmount = order.TotalAmount,
                CreatedAt = order.CreatedAt,
                Items = order.Items.Select(i => new ResultOrderItemDto
                {
                    OrderItemId = i.OrderItemId,
                    ProductId = i.ProductId,
                    ProductName = i.Product.Name,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    LineTotal = i.Quantity * i.UnitPrice
                }).ToList()
            };

        }

        public async Task<string?> TUpdateStatusAsync(int id, int orderStatusId)
        {
            var order = await _unitOfWork.Repository<Order>()
                .Query()
                .Include(x => x.Items)
                .FirstOrDefaultAsync(x => x.OrderId == id);

            if (order is null)
                return "Sipariş bulunamadı.";

            var status = await _unitOfWork.Repository<OrderStatus>().GetByIdAsync(orderStatusId);
            if (status is null)
                return "Sipariş durumu bulunamadı.";

            // Zaten iptal edilmiş sipariş tekrar değiştirilemez (çift stok iadesini önler)
            if (order.OrderStatusId == 4)
                return "İptal edilmiş bir siparişin durumu değiştirilemez.";

            // Yeni durum "İptal" (4) ise satırlardaki stokları depoya geri iade et
            if (orderStatusId == 4)
            {
                foreach (var item in order.Items)
                {
                    var balance = await _unitOfWork.Repository<StockBalance>()
                        .Query()
                        .FirstOrDefaultAsync(x => x.ProductId == item.ProductId && x.WarehouseId == order.WarehouseId);

                    if (balance is null)
                    {
                        balance = new StockBalance
                        {
                            ProductId = item.ProductId,
                            WarehouseId = order.WarehouseId,
                            Quantity = item.Quantity
                        };
                        await _unitOfWork.Repository<StockBalance>().AddAsync(balance);
                    }
                    else
                    {
                        balance.Quantity += item.Quantity;
                        _unitOfWork.Repository<StockBalance>().Update(balance);
                    }

                    var movement = new StockMovement
                    {
                        ProductId = item.ProductId,
                        WarehouseId = order.WarehouseId,
                        StockMovementTypeId = 1, // Giriş (IsIncoming = true)
                        OrderId = order.OrderId,
                        Quantity = item.Quantity,
                        Description = $"{order.OrderNumber} siparişi iptal iadesi"
                    };

                    await _unitOfWork.Repository<StockMovement>().AddAsync(movement);
                }
            }

            order.OrderStatusId = orderStatusId;
            _unitOfWork.Repository<Order>().Update(order);
            await _unitOfWork.SaveChangesAsync();
            return null;
        }
    }
}
