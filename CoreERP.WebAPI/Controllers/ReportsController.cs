using CoreERP.Business.Abstract;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly IReportService _reportService;

        public ReportsController(IReportService reportService)
        {
            _reportService = reportService;
        }
        [HttpGet("stock-summary")]
        public async Task<IActionResult> GetStockSummary()
        {
            var values = await _reportService.TGetStockSummaryAsync();
            return Ok(values);
        }

        [HttpGet("sales-by-account")]
        public async Task<IActionResult> GetSalesByAccount()
        {
            var values = await _reportService.TGetSalesByAccountAsync();
            return Ok(values);
        }
    }
}
