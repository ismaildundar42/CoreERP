using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.ProductDtos;
using CoreERP.Entity.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;

namespace CoreERP.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }
        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            var values = await _productService.TGetAllAsync();
            return Ok(values);
        }
        [HttpGet("{id}")]
        public async Task<IActionResult> GetByIdProduct(int id)
        {
            var value = await _productService.TGetByIdAsync(id);
            if (value is null)
                return NotFound("Ürün bulunamadı.");

            return Ok(value);
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProduct(CreateProductDto createProductDto)
        {
            await _productService.TCreateAsync(createProductDto);
            return Ok("Ürün başarılı bir şekilde eklenmiştir!");
        }
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProduct(int id, UpdateProductDto updateProductDto)
        {
            var value = await _productService.TUpdateAsync(id, updateProductDto);
            if (!value)
                return NotFound("Güncellenecek ürün bulunamadı.");

            return Ok("Ürün başarılı bir şekilde güncellenmiştir!");
        }
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var value = await _productService.TDeleteAsync(id);
            if (!value)
                return NotFound("Silinecek ürün bulunamadı.");

            return Ok("Ürün başarılı bir şekilde silinmiştir!");
        }
    }
}
