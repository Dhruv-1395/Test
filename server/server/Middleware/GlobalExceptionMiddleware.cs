using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using server.Common.Exceptions;

namespace server.Middleware;

/// <summary>
/// Catches every unhandled exception and converts it into an RFC 7807
/// ProblemDetails response. Stack traces are only exposed in development.
/// </summary>
public class GlobalExceptionMiddleware
{
    private const string ProblemJson = "application/problem+json";

    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public GlobalExceptionMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            // The client disconnected; there is nobody to write a response to.
            _logger.LogInformation(
                "Request {Method} {Path} was cancelled by the client.",
                context.Request.Method,
                context.Request.Path);
        }
        catch (ValidationAppException exception)
        {
            var problem = new ValidationProblemDetails(exception.Errors)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Validation failed",
                Detail = exception.Message,
                Instance = context.Request.Path
            };

            await WriteProblemAsync(context, problem);
        }
        catch (NotFoundException exception)
        {
            await WriteProblemAsync(context, CreateProblem(
                context,
                StatusCodes.Status404NotFound,
                "Resource not found",
                exception.Message));
        }
        catch (BadRequestException exception)
        {
            await WriteProblemAsync(context, CreateProblem(
                context,
                StatusCodes.Status400BadRequest,
                "Bad request",
                exception.Message));
        }
        catch (ConflictException exception)
        {
            await WriteProblemAsync(context, CreateProblem(
                context,
                StatusCodes.Status409Conflict,
                "Conflict",
                exception.Message));
        }
        catch (DbUpdateException exception)
        {
            var postgresException = exception.InnerException as PostgresException
                ?? exception.GetBaseException() as PostgresException;

            var detail = postgresException?.SqlState switch
            {
                PostgresErrorCodes.UniqueViolation =>
                    "A record with the same unique value already exists.",
                PostgresErrorCodes.ForeignKeyViolation =>
                    "The operation violates a related record constraint.",
                _ => "A database constraint was violated."
            };

            _logger.LogWarning(
                exception,
                "Database update failed for {Method} {Path}: {Detail}",
                context.Request.Method,
                context.Request.Path,
                detail);

            await WriteProblemAsync(context, CreateProblem(
                context,
                StatusCodes.Status409Conflict,
                "Database conflict",
                detail));
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Unhandled exception for {Method} {Path}.",
                context.Request.Method,
                context.Request.Path);

            var detail = _environment.IsDevelopment()
                ? exception.ToString()
                : "An unexpected error occurred while processing the request.";

            await WriteProblemAsync(context, CreateProblem(
                context,
                StatusCodes.Status500InternalServerError,
                "Internal server error",
                detail));
        }
    }

    private static ProblemDetails CreateProblem(
        HttpContext context,
        int statusCode,
        string title,
        string detail)
    {
        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };

        problem.Extensions["traceId"] = context.TraceIdentifier;

        return problem;
    }

    private async Task WriteProblemAsync(HttpContext context, ProblemDetails problem)
    {
        if (context.Response.HasStarted)
        {
            _logger.LogWarning(
                "The response has already started; cannot write a ProblemDetails body.");
            return;
        }

        problem.Extensions["traceId"] = context.TraceIdentifier;
        context.Response.Clear();
        context.Response.StatusCode = problem.Status ?? StatusCodes.Status500InternalServerError;

        await context.Response.WriteAsJsonAsync(
            problem,
            options: null,
            contentType: ProblemJson,
            cancellationToken: context.RequestAborted);
    }
}
