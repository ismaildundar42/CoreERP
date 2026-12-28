using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.ReportDtos
{
    public class SalesByAccountReportDto
    {
        public int AccountId { get; set; }
        public string AccountName { get; set; } = string.Empty;
        public int OrderCount { get; set; }
        public decimal TotalSales { get; set; }
    }
}
