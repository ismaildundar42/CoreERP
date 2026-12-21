using CoreERP.Business.DTOs.ProductDtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Abstract
{
    public interface IProductService
    {
        Task<List<ResultProductDto>> TGetAllAsync();
        Task<ResultProductDto?> TGetByIdAsync(int id);
        Task<ResultProductDto> TCreateAsync(CreateProductDto dto);
        Task<bool> TUpdateAsync(int id, UpdateProductDto dto);
        Task<bool> TDeleteAsync(int id);
    }
}
