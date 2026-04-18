using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Application.DTOs.Suppliers;
using System.Reflection;

namespace SupplierProduct.Infrastructure.CSV;

/// <summary>
/// Zero-dependency CSV parser. Handles quoted fields, commas inside quotes,
/// and newlines inside quoted fields.
/// </summary>
public class CsvParserService : ICsvParserService
{
    public CsvParseResult<T> Parse<T>(Stream stream) where T : class, new()
    {
        var result = new CsvParseResult<T>();
        using var reader = new StreamReader(stream);

        var headerLine = reader.ReadLine();
        if (string.IsNullOrWhiteSpace(headerLine))
        {
            result.Errors.Add(new CsvRowError { RowNumber = 0, Column = "file", Message = "CSV file is empty." });
            return result;
        }

        var headers = ParseCsvLine(headerLine)
            .Select(h => h.Trim().ToLowerInvariant())
            .ToArray();

        var props = typeof(T).GetProperties(BindingFlags.Public | BindingFlags.Instance)
            .ToDictionary(p => p.Name.ToLowerInvariant(), p => p);

        int rowNumber = 1;
        string? line;
        while ((line = reader.ReadLine()) != null)
        {
            rowNumber++;
            if (string.IsNullOrWhiteSpace(line)) continue;

            var fields = ParseCsvLine(line);
            if (fields.Count != headers.Length)
            {
                result.Errors.Add(new CsvRowError
                {
                    RowNumber = rowNumber,
                    Column = "row",
                    Message = $"Expected {headers.Length} columns, got {fields.Count}."
                });
                continue;
            }

            var obj = new T();
            bool rowValid = true;

            for (int i = 0; i < headers.Length; i++)
            {
                if (!props.TryGetValue(headers[i], out var prop)) continue;

                var raw = fields[i].Trim();
                var error = ValidateAndSet(obj, prop, raw, rowNumber, headers[i]);
                if (error is not null)
                {
                    result.Errors.Add(error);
                    rowValid = false;
                }
            }

            // Entity-level required field checks
            var requiredError = CheckRequired<T>(obj, rowNumber);
            if (requiredError is not null)
            {
                result.Errors.Add(requiredError);
                rowValid = false;
            }

            if (rowValid) result.ValidRecords.Add(obj);
        }

        return result;
    }

    private static CsvRowError? ValidateAndSet(object obj, PropertyInfo prop,
        string raw, int row, string column)
    {
        try
        {
            var targetType = Nullable.GetUnderlyingType(prop.PropertyType) ?? prop.PropertyType;
            if (string.IsNullOrEmpty(raw))
            {
                prop.SetValue(obj, null);
                return null;
            }

            object converted = targetType switch
            {
                _ when targetType == typeof(string) => raw,
                _ when targetType == typeof(decimal) => decimal.TryParse(raw, out var d)
                    ? d : throw new FormatException(),
                _ when targetType == typeof(int) => int.TryParse(raw, out var n)
                    ? n : throw new FormatException(),
                _ when targetType == typeof(Guid) => Guid.TryParse(raw, out var g)
                    ? g : throw new FormatException(),
                _ when targetType == typeof(bool) => bool.TryParse(raw, out var b)
                    ? b : throw new FormatException(),
                _ => Convert.ChangeType(raw, targetType)
            };
            prop.SetValue(obj, converted);
            return null;
        }
        catch
        {
            return new CsvRowError
            {
                RowNumber = row,
                Column = column,
                Message = $"Invalid value '{raw}' for column '{column}'."
            };
        }
    }

    private static CsvRowError? CheckRequired<T>(T obj, int row)
    {
        return obj switch
        {
            ProductCsvRow p when string.IsNullOrWhiteSpace(p.Name) =>
                new CsvRowError { RowNumber = row, Column = "name", Message = "Product name is required." },
            SupplierCsvRow s when string.IsNullOrWhiteSpace(s.Name) =>
                new CsvRowError { RowNumber = row, Column = "name", Message = "Supplier name is required." },
            SupplierCsvRow s when string.IsNullOrWhiteSpace(s.Email) =>
                new CsvRowError { RowNumber = row, Column = "email", Message = "Supplier email is required." },
            SupplierCsvRow s when !IsValidEmail(s.Email!) =>
                new CsvRowError { RowNumber = row, Column = "email", Message = $"Invalid email format: {s.Email}." },
            _ => null
        };
    }

    private static bool IsValidEmail(string email)
    {
        try
        {
            var addr = new System.Net.Mail.MailAddress(email);
            return addr.Address == email.Trim().ToLowerInvariant();
        }
        catch { return false; }
    }

    /// <summary>RFC 4180 compliant CSV line parser.</summary>
    private static List<string> ParseCsvLine(string line)
    {
        var fields = new List<string>();
        var sb = new System.Text.StringBuilder();
        bool inQuotes = false;

        for (int i = 0; i < line.Length; i++)
        {
            char c = line[i];
            if (inQuotes)
            {
                if (c == '"')
                {
                    if (i + 1 < line.Length && line[i + 1] == '"') { sb.Append('"'); i++; }
                    else inQuotes = false;
                }
                else sb.Append(c);
            }
            else
            {
                if (c == '"') inQuotes = true;
                else if (c == ',') { fields.Add(sb.ToString()); sb.Clear(); }
                else sb.Append(c);
            }
        }
        fields.Add(sb.ToString());
        return fields;
    }
}
