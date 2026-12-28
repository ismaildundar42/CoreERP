using CoreERP.Business.DTOs.AuthDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IAuthService
    {
        Task<string?> TRegisterAsync(RegisterDto dto);
        Task<AuthResponseDto?> TLoginAsync(LoginDto dto);
    }
}
