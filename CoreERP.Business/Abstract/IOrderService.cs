using CoreERP.Business.DTOs.OrderDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IOrderService
    {
        Task<List<ResultOrderDto>> TGetAllAsync();
        Task<ResultOrderDto?> TGetByIdAsync(int id);
        Task<string?> TCreateAsync(CreateOrderDto dto);
        Task<string?> TUpdateStatusAsync(int id, int orderStatusId);
    }
}
