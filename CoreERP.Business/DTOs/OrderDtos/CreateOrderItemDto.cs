using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.OrderDtos
{
    public class CreateOrderItemDto
    {
        public int ProductId { get; set; }
        public decimal Quantity { get; set; }
    }
}
