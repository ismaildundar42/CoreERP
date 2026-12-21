namespace CoreERP.Entity.Entities;

public class StockBalance
{
    public int StockBalanceId { get; set; }
    public int ProductId { get; set; }
    public int WarehouseId { get; set; }
    public decimal Quantity { get; set; }
    public byte[]? RowVersion { get; set; }

    public Product Product { get; set; } = null!;
    public Warehouse Warehouse { get; set; } = null!;
}
