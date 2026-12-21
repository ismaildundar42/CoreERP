using CoreERP.DataAccess.Repositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.DataAccess.UnitOfWork
{
    public interface IUnitOfWork
    {
        IGenericRepository<T> Repository<T>() where T : class;
        Task<int> SaveChangesAsync();
    }
}
