using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.OrderDtos;
using CoreERP.DataAccess.UnitOfWork;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }
        [HttpGet]
        public async Task<IActionResult> GetAllOrders()
        {
            var values = await _orderService.TGetAllAsync();
            return Ok(values);
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdOrder(int id)
        {
            var value = await _orderService.TGetByIdAsync(id);
            if (value is null)
                return NotFound("Sipariş bulunamadı.");

            return Ok(value);
        }
        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderDto dto)
        {
            var value = await _orderService.TCreateAsync(dto);
            if (value is not null)
                return BadRequest(value);

            return Ok("Sipariş başarılı bir şekilde oluşturuldu!");
        }
        [HttpPut("{id}/status/{orderStatusId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(int id, int orderStatusId)
        {
            var value = await _orderService.TUpdateStatusAsync(id, orderStatusId);
            if (value is not null)
                return BadRequest(value);

            return Ok("Sipariş durumu güncellendi!");
        }
    }
}
