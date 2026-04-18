using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Domain.Entities;

namespace SupplierProduct.Application.Products.Commands.UploadProductsCsv;

public record UploadProductsCsvCommand(Stream CsvStream) : IRequest<UploadCsvResult>;

public record UploadCsvResult(bool Success, int ImportedCount, List<CsvRowError> Errors);

public class UploadProductsCsvCommandHandler : IRequestHandler<UploadProductsCsvCommand, UploadCsvResult>
{
    private readonly IUnitOfWork _uow;
    private readonly ICsvParserService _csvParser;

    public UploadProductsCsvCommandHandler(IUnitOfWork uow, ICsvParserService csvParser)
    {
        _uow = uow;
        _csvParser = csvParser;
    }

    public async Task<UploadCsvResult> Handle(UploadProductsCsvCommand request, CancellationToken cancellationToken)
    {
        var parseResult = _csvParser.Parse<ProductCsvRow>(request.CsvStream);

        if (!parseResult.IsValid)
            return new UploadCsvResult(false, 0, parseResult.Errors);

        var suppliers = (await _uow.Suppliers.GetAllAsync(cancellationToken))
            .ToDictionary(s => s.Email.ToLowerInvariant(), s => s.Id);

        var products = parseResult.ValidRecords.Select(row =>
        {
            Guid? supplierId = row.SupplierEmail is not null &&
                suppliers.TryGetValue(row.SupplierEmail.ToLowerInvariant(), out var sid)
                ? sid : null;

            return Product.Create(row.Name, row.Price, row.Stock,
                row.Description, row.Category, supplierId);
        }).ToList();

        await _uow.Products.AddRangeAsync(products, cancellationToken);
        await _uow.SaveChangesAsync(cancellationToken);

        return new UploadCsvResult(true, products.Count, new List<CsvRowError>());
    }
}
