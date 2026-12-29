public static class TicketRules
{
    public static readonly string[] Statuses = ["open", "in_progress", "closed"];
    public static readonly string[] Priorities = ["low", "medium", "high"];

    public static List<string> WebhookReasons(string oldStatus, string oldPriority, string newStatus, string newPriority)
    {
        var reasons = new List<string>();
        if (oldStatus != "closed" && newStatus == "closed") reasons.Add("status_closed");
        if (oldPriority != "high" && newPriority == "high") reasons.Add("priority_high");
        return reasons;
    }
}
