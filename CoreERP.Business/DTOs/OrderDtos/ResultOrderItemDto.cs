using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.OrderDtos
{
    public class ResultOrderItemDto
    {
        public int OrderItemId { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal LineTotal { get; set; }
    }
}
