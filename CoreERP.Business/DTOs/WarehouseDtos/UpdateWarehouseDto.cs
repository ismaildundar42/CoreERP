using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.WarehouseDtos
{
    public class UpdateWarehouseDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Location { get; set; }
        public bool IsActive { get; set; }
    }
}
