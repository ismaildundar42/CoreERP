using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.ReportDtos
{
    public class StockSummaryReportDto
    {
        public string ProductCode { get; set; } = string.Empty;
        public string ProductName { get; set; } = string.Empty;
        public string WarehouseName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalValue { get; set; }
    }
}
