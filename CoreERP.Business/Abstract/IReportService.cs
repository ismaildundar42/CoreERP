using CoreERP.Business.DTOs.ReportDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IReportService
    {
        Task<List<StockSummaryReportDto>> TGetStockSummaryAsync();
        Task<List<SalesByAccountReportDto>> TGetSalesByAccountAsync();
    }
}
