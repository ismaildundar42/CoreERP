using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.OrderDtos
{
    public class ResultOrderDto
    {
        public int OrderId { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public int AccountId { get; set; }
        public string AccountName { get; set; } = string.Empty;
        public int WarehouseId { get; set; }
        public string WarehouseName { get; set; } = string.Empty;
        public int OrderStatusId { get; set; }
        public string OrderStatusName { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<ResultOrderItemDto> Items { get; set; } = new List<ResultOrderItemDto>();
    }
}
