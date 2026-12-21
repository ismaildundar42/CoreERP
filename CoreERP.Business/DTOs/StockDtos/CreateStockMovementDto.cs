using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.StockDtos
{
    public class CreateStockMovementDto
    {
        public int ProductId { get; set; }
        public int WarehouseId { get; set; }
        public int StockMovementTypeId { get; set; }
        public decimal Quantity { get; set; }
        public string? Description { get; set; }
    }
}
