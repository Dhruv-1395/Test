namespace server.Common;

/// <summary>
/// Reusable pagination envelope returned by all list endpoints.
/// </summary>
public sealed class PagedResult<T>
{
    public IReadOnlyList<T> Data { get; init; } = Array.Empty<T>();

    public int PageNumber { get; init; }

    public int PageSize { get; init; }

    public int TotalRecords { get; init; }

    public int TotalPages { get; init; }

    public static PagedResult<T> Create(
        IReadOnlyList<T> data,
        int pageNumber,
        int pageSize,
        int totalRecords)
    {
        return new PagedResult<T>
        {
            Data = data,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalRecords = totalRecords,
            TotalPages = pageSize > 0
                ? (int)Math.Ceiling(totalRecords / (double)pageSize)
                : 0
        };
    }
}
