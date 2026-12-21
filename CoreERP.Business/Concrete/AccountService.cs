using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.AccountDtos;
using CoreERP.DataAccess.UnitOfWork;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using CoreERP.Entity.Entities;
namespace CoreERP.Business.Concrete
{
    public class AccountService : IAccountService
    {
        private readonly IUnitOfWork _unitOfWork;

        public AccountService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<ResultAccountDto> TCreateAsync(CreateAccountDto dto)
        {
            var account = new Account
            {
                Name = dto.Name,
                Phone = dto.Phone,
                Email = dto.Email,
                AccountTypeId = dto.AccountTypeId
            };

            await _unitOfWork.Repository<Account>().AddAsync(account);
            await _unitOfWork.SaveChangesAsync();

            var accountType = await _unitOfWork.Repository<AccountType>().GetByIdAsync(account.AccountTypeId);

            return new ResultAccountDto
            {
                AccountId = account.AccountId,
                Name = account.Name,
                Phone = account.Phone,
                Email = account.Email,
                AccountTypeId = account.AccountTypeId,
                AccountTypeName = accountType?.Name ?? string.Empty,
                IsActive = account.IsActive,
                CreatedAt = account.CreatedAt
            };
        }

        public async Task<bool> TDeleteAsync(int id)
        {
            var account = await _unitOfWork.Repository<Account>().GetByIdAsync(id);
            if (account is null)
                return false;

            _unitOfWork.Repository<Account>().Delete(account);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<List<ResultAccountDto>> TGetAllAsync()
        {
            var accounts = await _unitOfWork.Repository<Account>()
                .Query()
                .AsNoTracking()
                .Include(x => x.AccountType)
                .ToListAsync();

            return accounts.Select(x => new ResultAccountDto
            {
                AccountId = x.AccountId,
                Name = x.Name,
                Phone = x.Phone,
                Email = x.Email,
                AccountTypeId = x.AccountTypeId,
                AccountTypeName = x.AccountType.Name,
                IsActive = x.IsActive,
                CreatedAt = x.CreatedAt
            }).ToList();
        }

        public async Task<ResultAccountDto?> TGetByIdAsync(int id)
        {
            var account = await _unitOfWork.Repository<Account>()
                .Query()
                .AsNoTracking()
                .Include(x => x.AccountType)
                .FirstOrDefaultAsync(x => x.AccountId == id);

            if (account is null)
                return null;

            return new ResultAccountDto
            {
                AccountId = account.AccountId,
                Name = account.Name,
                Phone = account.Phone,
                Email = account.Email,
                AccountTypeId = account.AccountTypeId,
                AccountTypeName = account.AccountType.Name,
                IsActive = account.IsActive,
                CreatedAt = account.CreatedAt
            };
        }

        public async Task<bool> TUpdateAsync(int id, UpdateAccountDto dto)
        {
            var account = await _unitOfWork.Repository<Account>().GetByIdAsync(id);
            if (account is null)
                return false;

            account.Name = dto.Name;
            account.Phone = dto.Phone;
            account.Email = dto.Email;
            account.AccountTypeId = dto.AccountTypeId;
            account.IsActive = dto.IsActive;

            _unitOfWork.Repository<Account>().Update(account);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }
    }
}
