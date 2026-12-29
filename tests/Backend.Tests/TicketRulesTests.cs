public class TicketRulesTests
{
    [Fact]
    public void ClosingTicket_ReturnsStatusClosedReason()
    {
        var reasons = TicketRules.WebhookReasons("open", "low", "closed", "low");

        Assert.Equal(["status_closed"], reasons);
    }

    [Fact]
    public void RaisingPriorityToHigh_ReturnsPriorityHighReason()
    {
        var reasons = TicketRules.WebhookReasons("open", "medium", "open", "high");

        Assert.Equal(["priority_high"], reasons);
    }

    [Fact]
    public void ClosingAndRaisingPriorityAtOnce_ReturnsBothReasons()
    {
        var reasons = TicketRules.WebhookReasons("open", "low", "closed", "high");

        Assert.Equal(["status_closed", "priority_high"], reasons);
    }

    [Fact]
    public void NoTransition_ReturnsNoReasons()
    {
        Assert.Empty(TicketRules.WebhookReasons("closed", "high", "closed", "high"));
        Assert.Empty(TicketRules.WebhookReasons("open", "low", "in_progress", "medium"));
    }
}
