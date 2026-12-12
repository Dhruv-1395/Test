using Microsoft.AspNetCore.Mvc;
using server.Common;
using server.DTOs;
using server.Services.Interfaces;

namespace server.Controllers;

[ApiController]
[Route("api/products")]
[Produces("application/json")]
public class ProductController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductController(IProductService productService)
    {
        _productService = productService;
    }

    /// <summary>
    /// Returns a filtered, sorted and paginated list of products.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<ProductResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PagedResult<ProductResponseDto>>> GetProducts(
        [FromQuery] ProductQueryDto query,
        CancellationToken cancellationToken)
    {
        var result = await _productService
            .GetProductsAsync(query, cancellationToken);

        return Ok(result);
    }

    /// <summary>
    /// Returns a single product by ID.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<ProductResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<ProductResponseDto>>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var product = await _productService
            .GetByIdAsync(id, cancellationToken);

        return Ok(ApiResponse<ProductResponseDto>.Ok(product));
    }

    /// <summary>
    /// Creates a product and assigns it to one or more existing categories.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ProductResponseDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ApiResponse<ProductResponseDto>>> Create(
        [FromBody] ProductCreateDto dto,
        CancellationToken cancellationToken)
    {
        var product = await _productService
            .CreateAsync(dto, cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = product.Id },
            ApiResponse<ProductResponseDto>.Ok(
                product,
                "Product created successfully."));
    }

    /// <summary>
    /// Updates a product and replaces its category assignments.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<ProductResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<ProductResponseDto>>> Update(
        int id,
        [FromBody] ProductUpdateDto dto,
        CancellationToken cancellationToken)
    {
        var product = await _productService
            .UpdateAsync(id, dto, cancellationToken);

        return Ok(ApiResponse<ProductResponseDto>.Ok(
            product,
            "Product updated successfully."));
    }

    /// <summary>
    /// Deletes a product and its category assignments.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken)
    {
        await _productService.DeleteAsync(id, cancellationToken);

        return NoContent();
    }
}
