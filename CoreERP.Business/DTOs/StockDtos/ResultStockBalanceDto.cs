using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.StockDtos
{
    public class ResultStockBalanceDto
    {
        public int StockBalanceId { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int WarehouseId { get; set; }
        public string WarehouseName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
    }
}
