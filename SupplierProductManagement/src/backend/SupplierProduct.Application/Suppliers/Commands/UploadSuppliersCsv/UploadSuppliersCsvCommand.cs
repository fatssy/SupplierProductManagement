using MediatR;
using SupplierProduct.Application.Common.Interfaces;
using SupplierProduct.Application.DTOs.Suppliers;
using SupplierProduct.Application.Products.Commands.UploadProductsCsv;
using SupplierProduct.Domain.Entities;

namespace SupplierProduct.Application.Suppliers.Commands.UploadSuppliersCsv;

public record UploadSuppliersCsvCommand(Stream CsvStream) : IRequest<UploadCsvResult>;

public class UploadSuppliersCsvCommandHandler : IRequestHandler<UploadSuppliersCsvCommand, UploadCsvResult>
{
    private readonly IUnitOfWork _uow;
    private readonly ICsvParserService _csvParser;

    public UploadSuppliersCsvCommandHandler(IUnitOfWork uow, ICsvParserService csvParser)
    {
        _uow = uow;
        _csvParser = csvParser;
    }

    public async Task<UploadCsvResult> Handle(UploadSuppliersCsvCommand request, CancellationToken cancellationToken)
    {
        var parseResult = _csvParser.Parse<SupplierCsvRow>(request.CsvStream);

        if (!parseResult.IsValid)
            return new UploadCsvResult(false, 0, parseResult.Errors);

        var suppliers = parseResult.ValidRecords
            .Select(row => Supplier.Create(row.Name, row.Email, row.Phone, row.Address))
            .ToList();

        await _uow.Suppliers.AddRangeAsync(suppliers, cancellationToken);
        await _uow.SaveChangesAsync(cancellationToken);

        return new UploadCsvResult(true, suppliers.Count, new());
    }
}
