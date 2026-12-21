using CoreERP.Business.DTOs.AccountDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IAccountService
    {
        Task<List<ResultAccountDto>> TGetAllAsync();
        Task<ResultAccountDto?> TGetByIdAsync(int id);
        Task<ResultAccountDto> TCreateAsync(CreateAccountDto dto);
        Task<bool> TUpdateAsync(int id, UpdateAccountDto dto);
        Task<bool> TDeleteAsync(int id);
    }
}
