using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.DTOs.AccountDtos
{
    public class CreateAccountDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public int AccountTypeId { get; set; }
    }
}
