using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.AccountDtos
{
    public class ResultAccountDto
    {
        public int AccountId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public int AccountTypeId { get; set; }
        public string AccountTypeName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
