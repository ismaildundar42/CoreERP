using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.WarehouseDtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class WarehousesController : ControllerBase
    {
        private readonly IWarehouseService _warehouseService;

        public WarehousesController(IWarehouseService warehouseService)
        {
            _warehouseService = warehouseService;
        }
        [HttpGet]
        public async Task<IActionResult> GetAllWarehouses()
        {
            var values = await _warehouseService.TGetAllAsync();
            return Ok(values);
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdWarehouse(int id)
        {
            var value = await _warehouseService.TGetByIdAsync(id);
            if (value is null)
                return NotFound("Depo bulunamadı.");

            return Ok(value);
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateWarehouse(CreateWarehouseDto dto)
        {
            await _warehouseService.TCreateAsync(dto);
            return Ok("Depo başarılı bir şekilde eklenmiştir!");
        }
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateWarehouse(int id, UpdateWarehouseDto dto)
        {
            var value = await _warehouseService.TUpdateAsync(id, dto);
            if (!value)
                return NotFound("Güncellenecek depo bulunamadı.");

            return Ok("Depo başarılı bir şekilde güncellenmiştir!");
        }
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteWarehouse(int id)
        {
            var value = await _warehouseService.TDeleteAsync(id);
            if (!value)
                return NotFound("Silinecek depo bulunamadı.");

            return Ok("Depo başarılı bir şekilde silinmiştir!");
        }
    }
}
