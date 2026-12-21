namespace CoreERP.Entity.Entities;

public class StockMovementType
{
    public int StockMovementTypeId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsIncoming { get; set; }

    public ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();
}
