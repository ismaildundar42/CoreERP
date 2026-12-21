namespace CoreERP.Entity.Entities;

public class StockMovement
{
    public int StockMovementId { get; set; }
    public int ProductId { get; set; }
    public int WarehouseId { get; set; }
    public int StockMovementTypeId { get; set; }
    public int? OrderId { get; set; }
    public decimal Quantity { get; set; }
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Product Product { get; set; } = null!;
    public Warehouse Warehouse { get; set; } = null!;
    public StockMovementType StockMovementType { get; set; } = null!;
    public Order? Order { get; set; }
}
