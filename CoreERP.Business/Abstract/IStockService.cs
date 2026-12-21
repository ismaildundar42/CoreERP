using CoreERP.Business.DTOs.StockDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IStockService
    {
        Task<List<ResultStockBalanceDto>> TGetBalancesAsync();
        Task<List<ResultStockMovementDto>> TGetMovementsAsync();
        Task<string?> TCreateMovementAsync(CreateStockMovementDto dto);
    }
}
