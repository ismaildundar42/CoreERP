using CoreERP.Business.Abstract;
using CoreERP.Business.DTOs.ReportDtos;
using CoreERP.DataAccess.Context;
using Dapper;
using System;
using System.Collections.Generic;
using System.Text;

namespace CoreERP.Business.Concrete
{
    public class ReportService : IReportService
    {
        private readonly DapperContext _dapperContext;

        public ReportService(DapperContext dapperContext)
        {
            _dapperContext = dapperContext;
        }

        public async Task<List<SalesByAccountReportDto>> TGetSalesByAccountAsync()
        {
            const string sql = @"
                SELECT
                    a.AccountId,
                    a.Name AS AccountName,
                    COUNT(o.OrderId) AS OrderCount,
                    ISNULL(SUM(o.TotalAmount), 0) AS TotalSales
                FROM Accounts a
                LEFT JOIN Orders o ON a.AccountId = o.AccountId AND o.OrderStatusId <> 4
                GROUP BY a.AccountId, a.Name
                ORDER BY TotalSales DESC";

            using var connection = _dapperContext.CreateConnection();
            var result = await connection.QueryAsync<SalesByAccountReportDto>(sql);
            return result.ToList();
        }

        public async Task<List<StockSummaryReportDto>> TGetStockSummaryAsync()
        {
            const string sql = @"
                SELECT
                    p.Code AS ProductCode,
                    p.Name AS ProductName,
                    w.Name AS WarehouseName,
                    sb.Quantity,
                    p.UnitPrice,
                    (sb.Quantity * p.UnitPrice) AS TotalValue
                FROM StockBalances sb
                INNER JOIN Products p ON sb.ProductId = p.ProductId
                INNER JOIN Warehouses w ON sb.WarehouseId = w.WarehouseId
                ORDER BY w.Name, p.Name";

            using var connection = _dapperContext.CreateConnection();

            var result = await connection.QueryAsync<StockSummaryReportDto>(sql);
            return result.ToList();
        }
    }
}
