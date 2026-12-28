using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.AccountDtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AccountsController : ControllerBase
    {
        private readonly IAccountService _accountService;

        public AccountsController(IAccountService accountService)
        {
            _accountService = accountService;
        }
        [HttpGet]
        public async Task<IActionResult> GetAllAccounts()
        {
            var values = await _accountService.TGetAllAsync();
            return Ok(values);
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdAccount(int id)
        {
            var value = await _accountService.TGetByIdAsync(id);
            if (value is null)
                return NotFound("Cari bulunamadı.");

            return Ok(value);
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateAccount(CreateAccountDto createAccountDto)
        {
            await _accountService.TCreateAsync(createAccountDto);
            return Ok("Cari başarılı bir şekilde eklenmiştir!");
        }
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateAccount(int id, UpdateAccountDto updateAccountDto)
        {
            var value = await _accountService.TUpdateAsync(id, updateAccountDto);
            if (!value)
                return NotFound("Güncellenecek cari bulunamadı.");

            return Ok("Cari başarılı bir şekilde güncellenmiştir!");
        }
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteAccount(int id)
        {
            var value = await _accountService.TDeleteAsync(id);
            if (!value)
                return NotFound("Silinecek cari bulunamadı.");

            return Ok("Cari başarılı bir şekilde silinmiştir!");
        }
    }
}
