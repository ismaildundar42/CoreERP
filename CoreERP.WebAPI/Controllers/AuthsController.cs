using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.AuthDtos;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthsController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthsController(IAuthService authService)
        {
            _authService = authService;
        }
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            var error = await _authService.TRegisterAsync(dto);
            if (error is not null)
                return BadRequest(error);

            return Ok("Kayıt başarılı!");
        }
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var result = await _authService.TLoginAsync(dto);
            if (result is null)
                return Unauthorized("E-posta veya şifre hatalı.");

            return Ok(result);
        }
    }
}
