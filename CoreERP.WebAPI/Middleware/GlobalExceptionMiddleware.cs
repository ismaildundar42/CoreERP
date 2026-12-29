using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json;

namespace CoreERP.WebAPI.Middleware
{
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (DbUpdateConcurrencyException ex)
            {
                _logger.LogWarning(ex, "Eşzamanlı güncelleme çakışması oluştu.");
                await WriteErrorResponseAsync(
                    context,
                    HttpStatusCode.Conflict,
                    "Bu kayıt başka bir kullanıcı tarafından güncellendi. Lütfen sayfayı yenileyip tekrar deneyin."
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Beklenmedik bir hata oluştu.");
                await WriteErrorResponseAsync(
                    context,
                    HttpStatusCode.InternalServerError,
                    "Sunucu tarafında beklenmedik bir hata oluştu."
                );
            }
        }
            private static async Task WriteErrorResponseAsync(HttpContext context, HttpStatusCode statusCode, string message)
        {
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)statusCode;

            var response = new
            {
                statusCode = (int)statusCode,
                message
            };

            await context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }
    }
    }
}
