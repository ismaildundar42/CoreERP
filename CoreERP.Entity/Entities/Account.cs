namespace CoreERP.Entity.Entities;

public class Account
{
    public int AccountId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public int AccountTypeId { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AccountType AccountType { get; set; } = null!;
    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
