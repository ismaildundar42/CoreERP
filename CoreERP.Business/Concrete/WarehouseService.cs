using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.WarehouseDtos;
using CoreERP.DataAccess.UnitOfWork;
using CoreERP.Entity.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Concrete
{
    public class WarehouseService : IWarehouseService
    {
        private readonly IUnitOfWork _unitOfWork;

        public WarehouseService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<ResultWarehouseDto> TCreateAsync(CreateWarehouseDto dto)
        {
            var warehouse = new Warehouse
            {
                Name = dto.Name,
                Location = dto.Location
            };
            await _unitOfWork.Repository<Warehouse>().AddAsync(warehouse);
            await _unitOfWork.SaveChangesAsync();

            return new ResultWarehouseDto
            {
                WarehouseId = warehouse.WarehouseId,
                Name = warehouse.Name,
                Location = warehouse.Location,
                IsActive = warehouse.IsActive,
                CreatedAt = warehouse.CreatedAt
            };
        }

        public async Task<bool> TDeleteAsync(int id)
        {
            var warehouse = await _unitOfWork.Repository<Warehouse>().GetByIdAsync(id);
            if (warehouse is null)
                return false;

            _unitOfWork.Repository<Warehouse>().Delete(warehouse);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<List<ResultWarehouseDto>> TGetAllAsync()
        {
            var value = await _unitOfWork.Repository<Warehouse>().GetAllAsync();

            return value.Select(x => new ResultWarehouseDto
            {
                WarehouseId = x.WarehouseId,
                Name = x.Name,
                Location = x.Location,
                IsActive = x.IsActive,
                CreatedAt = x.CreatedAt
            }).ToList();
        }

        public async Task<ResultWarehouseDto?> TGetByIdAsync(int id)
        {
            var value = await _unitOfWork.Repository<Warehouse>().GetByIdAsync(id);
            if (value is null)
                return null;

            return new ResultWarehouseDto
            {
                WarehouseId = value.WarehouseId,
                Name = value.Name,
                Location = value.Location,
                IsActive = value.IsActive,
                CreatedAt = value.CreatedAt
            };
        }

        public async Task<bool> TUpdateAsync(int id, UpdateWarehouseDto dto)
        {
            var value = await _unitOfWork.Repository<Warehouse>().GetByIdAsync(id);
            if (value is null)
                return false;

            value.Name = dto.Name;
            value.Location = dto.Location;
            value.IsActive = dto.IsActive;

            _unitOfWork.Repository<Warehouse>().Update(value);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }
    }
}
