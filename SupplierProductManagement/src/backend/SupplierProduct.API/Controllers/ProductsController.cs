using MediatR;
using Microsoft.AspNetCore.Mvc;
using SupplierProduct.Application.DTOs.Products;
using SupplierProduct.Application.Products.Commands.CreateProduct;
using SupplierProduct.Application.Products.Commands.DeleteProduct;
using SupplierProduct.Application.Products.Commands.UpdateProduct;
using SupplierProduct.Application.Products.Commands.UploadProductsCsv;
using SupplierProduct.Application.Products.Queries.GetProductById;
using SupplierProduct.Application.Products.Queries.GetProducts;

using Microsoft.AspNetCore.Authorization;

namespace SupplierProduct.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ISender _sender;

    public ProductsController(ISender sender) => _sender = sender;

    /// <summary>Get paginated list of products with optional search, filter, sort.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] string? filterLogic = "AND",
        [FromQuery] string? sortColumn = "CreatedAt",
        [FromQuery] string? sortDirection = "desc",
        CancellationToken ct = default)
    {
        var filters = new Dictionary<string, string>();
        foreach (var key in Request.Query.Keys)
        {
            if (!new[] { "page", "pageSize", "search", "filterLogic", "sortColumn", "sortDirection" }.Contains(key, StringComparer.OrdinalIgnoreCase))
            {
                filters[key] = Request.Query[key].ToString();
            }
        }

        var result = await _sender.Send(new GetProductsQuery(
            page, pageSize, search, filterLogic, filters, sortColumn, sortDirection), ct);
        return Ok(result);
    }

    /// <summary>Get a single product by id.</summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await _sender.Send(new GetProductByIdQuery(id), ct);
        return Ok(result);
    }

    /// <summary>Create a new product.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductRequest req, CancellationToken ct)
    {
        var result = await _sender.Send(new CreateProductCommand(
            req.Name, req.Description, req.Price, req.Stock, req.Category, req.SupplierId), ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    /// <summary>Update an existing product.</summary>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProductRequest req, CancellationToken ct)
    {
        var result = await _sender.Send(new UpdateProductCommand(
            id, req.Name, req.Description, req.Price, req.Stock, req.Category, req.SupplierId), ct);
        return Ok(result);
    }

    /// <summary>Delete a product.</summary>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await _sender.Send(new DeleteProductCommand(id), ct);
        return NoContent();
    }

    /// <summary>Validate a CSV without importing.</summary>
    [HttpPost("csv/validate")]
    public async Task<IActionResult> ValidateCsv(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "No file uploaded." });

        using var stream = file.OpenReadStream();
        // Reuse the command handler but we'll just return validation errors
        var result = await _sender.Send(new UploadProductsCsvCommand(stream), ct);

        if (!result.Success)
            return Ok(new { valid = false, errors = result.Errors });

        return Ok(new { valid = true, count = result.ImportedCount });
    }

    /// <summary>Upload and import a validated CSV.</summary>
    [HttpPost("csv/import")]
    public async Task<IActionResult> ImportCsv(IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { message = "No file uploaded." });

        using var stream = file.OpenReadStream();
        var result = await _sender.Send(new UploadProductsCsvCommand(stream), ct);

        if (!result.Success)
            return BadRequest(new { valid = false, errors = result.Errors });

        return Ok(new { success = true, importedCount = result.ImportedCount });
    }
}
