using CoreERP.Business.Abstract;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LookupsController : ControllerBase
    {
        private readonly ILookupService _lookupService;

        public LookupsController(ILookupService lookupService)
        {
            _lookupService = lookupService;
        }
        [HttpGet("GetAccountTypes")]
        public async Task<IActionResult> GetAccountTypes()
        {
            var values = await _lookupService.TGetAccountTypesAsync();
            return Ok(values);
        }

        [HttpGet("GetStockMovementTypes")]
        public async Task<IActionResult> GetStockMovementTypes()
        {
            var values = await _lookupService.TGetStockMovementTypesAsync();
            return Ok(values);
        }

        [HttpGet("GetOrderStatuses")]
        public async Task<IActionResult> GetOrderStatuses()
        {
            var values = await _lookupService.TGetOrderStatusesAsync();
            return Ok(values);
        }
    }
}
