using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.OrderDtos
{
    public class CreateOrderDto
    {
        public string OrderNumber { get; set; } = string.Empty;
        public int AccountId { get; set; }
        public int WarehouseId { get; set; }
        public List<CreateOrderItemDto> Items { get; set; } = new List<CreateOrderItemDto>();
    }
}
