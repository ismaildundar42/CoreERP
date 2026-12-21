using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.StockDtos
{
    public class ResultStockMovementDto
    {
        public int StockMovementId { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int WarehouseId { get; set; }
        public string WarehouseName { get; set; } = string.Empty;
        public int StockMovementTypeId { get; set; }
        public string MovementTypeName { get; set; } = string.Empty;
        public bool IsIncoming { get; set; }
        public int? OrderId { get; set; }
        public decimal Quantity { get; set; }
        public string? Description { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
