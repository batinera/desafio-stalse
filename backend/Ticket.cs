public class Ticket
{
    public int Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public string CustomerName { get; set; } = "";
    public string Channel { get; set; } = "";
    public string Subject { get; set; } = "";
    public string Status { get; set; } = "";
    public string Priority { get; set; } = "";
}

public record TicketPatch(string? Status, string? Priority);
