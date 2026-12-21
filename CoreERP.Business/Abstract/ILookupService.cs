using System;
using System.Collections.Generic;
using System.Text;
using static CoreERP.Business.DTOs.LookupDtos.LookupDto;

namespace CoreERP.Business.Abstract
{
    public interface ILookupService
    {
        Task<List<ResultAccountTypeDto>> TGetAccountTypesAsync();
        Task<List<ResultStockMovementTypeDto>> TGetStockMovementTypesAsync();
        Task<List<ResultOrderStatusDto>> TGetOrderStatusesAsync();
    }
}
