using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.LookupDtos;
using CoreERP.DataAccess.UnitOfWork;
using CoreERP.Entity.Entities;
using System;
using System.Collections.Generic;
using System.Text;
using static CoreERP.Business.DTOs.LookupDtos.LookupDto;

namespace CoreERP.Business.Concrete
{
    public class LookupService : ILookupService
    {
        private readonly IUnitOfWork _unitOfWork;

        public LookupService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<List<LookupDto.ResultAccountTypeDto>> TGetAccountTypesAsync()
        {
            var item = await _unitOfWork.Repository<AccountType>().GetAllAsync();

            return item.Select(x => new LookupDto.ResultAccountTypeDto
            {
                AccountTypeId = x.AccountTypeId,
                Name = x.Name
            }).ToList();
        }

        public async Task<List<LookupDto.ResultOrderStatusDto>> TGetOrderStatusesAsync()
        {
            var item = await _unitOfWork.Repository<OrderStatus>().GetAllAsync();

            return item.OrderBy(x => x.SortOrder)
                .Select(x => new LookupDto.ResultOrderStatusDto
                {
                    Name = x.Name,
                    OrderStatusId = x.OrderStatusId,
                    SortOrder = x.SortOrder
                }).ToList();
        }

        public async Task<List<LookupDto.ResultStockMovementTypeDto>> TGetStockMovementTypesAsync()
        {
            var items = await _unitOfWork.Repository<StockMovementType>().GetAllAsync();

            return items.Select(x => new ResultStockMovementTypeDto
            {
                StockMovementTypeId = x.StockMovementTypeId,
                Name = x.Name,
                IsIncoming = x.IsIncoming
            }).ToList();
        }
    }
}
