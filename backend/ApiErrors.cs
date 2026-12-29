using System.Text.Json;
using System.Text.Json.Serialization;

public enum ErrorCode
{
    TicketNotFound,
    EmptyPatch,
    InvalidStatus,
    InvalidPriority,
    MetricsUnavailable
}

public record ErrorResponse(ErrorCode Code, string Message);

public sealed class UpperSnakeCaseNamingPolicy : JsonNamingPolicy
{
    public override string ConvertName(string name) =>
        string.Concat(name.Select((c, i) => i > 0 && char.IsUpper(c) ? "_" + c : c.ToString())).ToUpperInvariant();
}

public static class ApiErrors
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
        Converters = { new JsonStringEnumConverter(new UpperSnakeCaseNamingPolicy()) }
    };

    public static IResult Error(ErrorCode code, int statusCode, string message) =>
        Results.Json(new ErrorResponse(code, message), JsonOptions, statusCode: statusCode);
}
