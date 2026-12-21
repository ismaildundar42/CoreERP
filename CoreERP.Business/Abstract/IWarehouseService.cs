using CoreERP.Business.DTOs.WarehouseDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IWarehouseService
    {
        Task<List<ResultWarehouseDto>> TGetAllAsync();
        Task<ResultWarehouseDto?> TGetByIdAsync(int id);
        Task<ResultWarehouseDto> TCreateAsync(CreateWarehouseDto dto);
        Task<bool> TUpdateAsync(int id, UpdateWarehouseDto dto);
        Task<bool> TDeleteAsync(int id);
    }
}
