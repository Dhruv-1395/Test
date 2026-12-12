namespace server.Common;

/// <summary>
/// Npgsql maps <see cref="DateTime"/> to timestamp with time zone and requires
/// offset-aware values. JSON payloads that omit an offset bind as
/// <see cref="DateTimeKind.Unspecified"/>, so normalise them to UTC.
/// </summary>
public static class DateTimeExtensions
{
    public static DateTime AsUtc(this DateTime value)
    {
        return value.Kind switch
        {
            DateTimeKind.Utc => value,
            DateTimeKind.Local => value.ToUniversalTime(),
            _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
        };
    }
}
