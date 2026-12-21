using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.ProductDtos;
using CoreERP.DataAccess.UnitOfWork;
using CoreERP.Entity.Entities;
using Microsoft.EntityFrameworkCore.SqlServer.Query.Internal;
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

namespace CoreERP.Business.Concrete
{
    public class ProductService : IProductService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ProductService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<ResultProductDto> TCreateAsync(CreateProductDto dto)
        {
            var product = new Product
            {
                Code = dto.Code,
                Name = dto.Name,
                UnitPrice = dto.UnitPrice
            };
            await _unitOfWork.Repository<Product>().AddAsync(product);
            await _unitOfWork.SaveChangesAsync();

            return new ResultProductDto
            {
                ProductId = product.ProductId,
                Code = product.Code,
                Name = product.Name,
                UnitPrice = product.UnitPrice,
                IsActive = product.IsActive,
                CreatedAt = product.CreatedAt
            };
        }

        public async Task<bool> TDeleteAsync(int id)
        {
            var product = await _unitOfWork.Repository<Product>().GetByIdAsync(id);
            if (product is null)
                return false;

            _unitOfWork.Repository<Product>().Delete(product);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<List<ResultProductDto>> TGetAllAsync()
        {
            var products = await _unitOfWork.Repository<Product>().GetAllAsync();
            return products.Select(x => new ResultProductDto
            {
                ProductId = x.ProductId,
                Code = x.Code,
                Name = x.Name,
                UnitPrice = x.UnitPrice,
                IsActive = x.IsActive,
                CreatedAt = x.CreatedAt
            }).ToList();
        }

        public async Task<ResultProductDto?> TGetByIdAsync(int id)
        {
            var product = await _unitOfWork.Repository<Product>().GetByIdAsync(id);
            if (product is null)
                return null;

            return new ResultProductDto
            {
                Code = product.Code,
                CreatedAt = product.CreatedAt,
                IsActive = product.IsActive,
                Name = product.Name,
                ProductId = product.ProductId,
                UnitPrice = product.UnitPrice
            };
        }

        public async Task<bool> TUpdateAsync(int id, UpdateProductDto dto)
        {
            var product = await _unitOfWork.Repository<Product>().GetByIdAsync(id);
            if (product is null)
                return false;

            product.Code = dto.Code;
            product.Name = dto.Name;
            product.UnitPrice = dto.UnitPrice;
            product.IsActive = dto.IsActive;

             _unitOfWork.Repository<Product>().Update(product);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }
    }
}
