using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.ProductDtos
{
    public class UpdateProductDto
    {
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public bool IsActive { get; set; }
    }
}
