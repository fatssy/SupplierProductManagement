using MediatR;
using Microsoft.AspNetCore.Mvc;
using SupplierProduct.Application.DTOs.Suppliers;
using SupplierProduct.Application.Suppliers.Commands.CreateSupplier;
using SupplierProduct.Application.Suppliers.Commands.DeleteSupplier;
using SupplierProduct.Application.Suppliers.Commands.UpdateSupplier;
using SupplierProduct.Application.Suppliers.Commands.UploadSuppliersCsv;
using SupplierProduct.Application.Suppliers.Queries.GetSupplierById;
using SupplierProduct.Application.Suppliers.Queries.GetSuppliers;

using Microsoft.AspNetCore.Authorization;

namespace SupplierProduct.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class SuppliersController : ControllerBase
{
    private readonly ISender _sender;

    public SuppliersController(ISender sender) => _sender = sender;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] string? filterLogic = "OR",
        [FromQuery] string? sortColumn = "CreatedAt",
        [FromQuery] string? sortDirection = "desc",
        CancellationToken ct = default)
    {
        var result = await _sender.Send(new GetSuppliersQuery(
            page, pageSize, search, filterLogic, null, sortColumn, sortDirection), ct);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await _sender.Send(new GetSupplierByIdQuery(id), ct);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSupplierRequest req, CancellationToken ct)
    {
        var result = await _sender.Send(new CreateSupplierCommand(
            req.Name, req.Email, req.Phone, req.Address), ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSupplierRequest req, CancellationToken ct)
    {
        var result = await _sender.Send(new UpdateSupplierCommand(
            id, req.Name, req.Email, req.Phone, req.Address), ct);
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _sender.Send(new DeleteSupplierCommand(id), ct);
        return NoContent();
    }

    [HttpPost("csv/validate")]
    public async Task<IActionResult> ValidateCsv(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "No file uploaded." });

        using var stream = file.OpenReadStream();
        var result = await _sender.Send(new UploadSuppliersCsvCommand(stream), ct);

        if (!result.Success)
            return Ok(new { valid = false, errors = result.Errors });

        return Ok(new { valid = true, count = result.ImportedCount });
    }

    [HttpPost("csv/import")]
    public async Task<IActionResult> ImportCsv(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "No file uploaded." });

        using var stream = file.OpenReadStream();
        var result = await _sender.Send(new UploadSuppliersCsvCommand(stream), ct);

        if (!result.Success)
            return BadRequest(new { valid = false, errors = result.Errors });

        return Ok(new { success = true, importedCount = result.ImportedCount });
    }
}
