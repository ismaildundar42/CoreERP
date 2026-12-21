using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.StockDtos;
using CoreERP.DataAccess.UnitOfWork;
using CoreERP.Entity.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Concrete
{
    public class StockService : IStockService
    {
        private readonly IUnitOfWork _unitOfWork;

        public StockService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<string?> TCreateMovementAsync(CreateStockMovementDto dto)
        {
            if (dto.Quantity <= 0)
            {
                return "Miktar 0'dan büyük olmalıdır.";
            }

            var movementType = await _unitOfWork.Repository<StockMovementType>().GetByIdAsync(dto.StockMovementTypeId);
            if (movementType is null)
            {
                return "Hareket tipi bulunamadı.";
            }

            var balance = await _unitOfWork.Repository<StockBalance>()
                .Query()
                .FirstOrDefaultAsync(x => x.ProductId == dto.ProductId && x.WarehouseId == dto.WarehouseId);

            if (balance is null)
            {
                if (!movementType.IsIncoming)
                {
                    return "Yetersiz stok.";
                }

                balance = new StockBalance
                {
                    ProductId = dto.ProductId,
                    WarehouseId = dto.WarehouseId,
                    Quantity = dto.Quantity
                };
                await _unitOfWork.Repository<StockBalance>().AddAsync(balance);
            }
            else
            {
                if (movementType.IsIncoming)
                {
                    balance.Quantity += dto.Quantity;
                }
                else
                {
                    if (balance.Quantity < dto.Quantity)
                    {
                        return "Yetersiz stok.";
                    }

                    balance.Quantity -= dto.Quantity;
                }

                _unitOfWork.Repository<StockBalance>().Update(balance);
            }

            var movement = new StockMovement
            {
                ProductId = dto.ProductId,
                WarehouseId = dto.WarehouseId,
                StockMovementTypeId = dto.StockMovementTypeId,
                Quantity = dto.Quantity,
                Description = dto.Description
            };

            await _unitOfWork.Repository<StockMovement>().AddAsync(movement);
            await _unitOfWork.SaveChangesAsync();
            return null;
        }

        public async Task<List<ResultStockBalanceDto>> TGetBalancesAsync()
        {
            var balances = await _unitOfWork.Repository<StockBalance>()
                .Query()
                .AsNoTracking()
                .Include(x => x.Product)
                .Include(y => y.Warehouse)
                .ToListAsync();

            return balances.Select(x => new ResultStockBalanceDto
            {
                StockBalanceId = x.StockBalanceId,
                ProductId = x.ProductId,
                ProductName = x.Product.Name,
                WarehouseId = x.WarehouseId,
                WarehouseName = x.Warehouse.Name,
                Quantity = x.Quantity
            }).ToList();
        }

        public async Task<List<ResultStockMovementDto>> TGetMovementsAsync()
        {
            var movements = await _unitOfWork.Repository<StockMovement>()
                .Query()
                .AsNoTracking()
                .Include(x => x.Product)
                .Include(x => x.Warehouse)
                .Include(x => x.StockMovementType)
                .OrderByDescending(y => y.CreatedAt)
                .ToListAsync();

            return movements.Select(x => new ResultStockMovementDto
            {
                StockMovementId = x.StockMovementId,
                ProductId = x.ProductId,
                ProductName = x.Product.Name,
                WarehouseId = x.WarehouseId,
                WarehouseName = x.Warehouse.Name,
                StockMovementTypeId = x.StockMovementTypeId,
                MovementTypeName = x.StockMovementType.Name,
                IsIncoming = x.StockMovementType.IsIncoming,
                OrderId = x.OrderId,
                Quantity = x.Quantity,
                Description = x.Description,
                CreatedAt = x.CreatedAt
            }).ToList();
        }
    }
}
