namespace CoreERP.Entity.Entities;

public class AccountType
{
    public int AccountTypeId { get; set; }
    public string Name { get; set; } = string.Empty;

    public ICollection<Account> Accounts { get; set; } = new List<Account>();
}
