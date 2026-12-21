using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.LookupDtos
{
    public class LookupDto
    {
        public class ResultAccountTypeDto
        {
            public int AccountTypeId { get; set; }
            public string Name { get; set; } = string.Empty;
        }

        public class ResultStockMovementTypeDto
        {
            public int StockMovementTypeId { get; set; }
            public string Name { get; set; } = string.Empty;
            public bool IsIncoming { get; set; }
        }

        public class ResultOrderStatusDto
        {
            public int OrderStatusId { get; set; }
            public string Name { get; set; } = string.Empty;
            public int SortOrder { get; set; }
        }
    }
}
