namespace SupplierProduct.Application.Common.Interfaces;

public interface ICsvParserService
{
    CsvParseResult<T> Parse<T>(Stream stream) where T : class, new();
}

public class CsvParseResult<T>
{
    public bool IsValid => !Errors.Any();
    public List<T> ValidRecords { get; init; } = new();
    public List<CsvRowError> Errors { get; init; } = new();
}

public class CsvRowError
{
    public int RowNumber { get; init; }
    public string Column { get; init; } = default!;
    public string Message { get; init; } = default!;
}
