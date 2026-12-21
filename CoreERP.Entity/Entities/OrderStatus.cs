namespace CoreERP.Entity.Entities;

public class OrderStatus
{
    public int OrderStatusId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int SortOrder { get; set; }

    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
