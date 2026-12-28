using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.StockDtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StocksController : ControllerBase
    {
        private readonly IStockService _stockService;

        public StocksController(IStockService stockService)
        {
            _stockService = stockService;
        }
        [HttpGet("GetBalances")]
        public async Task<IActionResult> GetBalances()
        {
            var value = await _stockService.TGetBalancesAsync();
            return Ok(value);
        }
        [HttpGet("GetMovements")]
        public async Task<IActionResult> GetMovements()
        {
            var value = await _stockService.TGetMovementsAsync();
            return Ok(value);
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateMovements(CreateStockMovementDto dto)
        {
            var value = await _stockService.TCreateMovementAsync(dto);
            if (value is not null)
                return BadRequest(value);

            return Ok("Stok hareketi başarılı bir şekilde işlendi!");
        }
    }
}
