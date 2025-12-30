// ===============================================
// ALMA FASHION WEBSITE - COMPLETE BACKEND
// ASP.NET Core Web API with Entity Framework
// ===============================================

// 1. DATABASE MODELS (Models/DbModels.cs)
// ===============================================
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace AlmaFashion.Models
{
    // User table - stores customer and admin accounts
    public class User
    {
        [Key]
        public int UserId { get; set; }
        
        [Required]
        [StringLength(100)]
        public string Name { get; set; }
        
        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; }
        
        [Required]
        [StringLength(255)]
        public string PasswordHash { get; set; }
        
        public bool IsAdmin { get; set; } = false;
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        
        // Navigation properties
        public virtual ICollection<Order> Orders { get; set; }
        public virtual ICollection<WishlistItem> WishlistItems { get; set; }
    }
    
    // Product table - stores fashion items
    public class Product
    {
        [Key]
        public int ProductId { get; set; }
        
        [Required]
        [StringLength(100)]
        public string Name { get; set; }
        
        [StringLength(500)]
        public string Description { get; set; }
        
        [Required]
        [Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }
        
        [Required]
        [StringLength(50)]
        public string Season { get; set; } // Fall, Winter, Summer
        
        [StringLength(255)]
        public string ImageUrl { get; set; }
        
        public int StockQuantity { get; set; } = 0;
        
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        
        // Navigation properties
        public virtual ICollection<OrderItem> OrderItems { get; set; }
        public virtual ICollection<WishlistItem> WishlistItems { get; set; }
    }
    
    // Order table - stores customer orders
    public class Order
    {
        [Key]
        public int OrderId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        [ForeignKey("UserId")]
        public virtual User User { get; set; }
        
        [Required]
        [Column(TypeName = "decimal(10,2)")]
        public decimal TotalAmount { get; set; }
        
        [Required]
        [StringLength(50)]
        public string Status { get; set; } // Processing, Shipped, Delivered
        
        public DateTime OrderDate { get; set; } = DateTime.Now;
        
        // Navigation properties
        public virtual ICollection<OrderItem> OrderItems { get; set; }
    }
    
    // OrderItem table - stores items in each order
    public class OrderItem
    {
        [Key]
        public int OrderItemId { get; set; }
        
        [Required]
        public int OrderId { get; set; }
        
        [ForeignKey("OrderId")]
        public virtual Order Order { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        [ForeignKey("ProductId")]
        public virtual Product Product { get; set; }
        
        [Required]
        public int Quantity { get; set; }
        
        [Required]
        [Column(TypeName = "decimal(10,2)")]
        public decimal Price { get; set; }
    }
    
    // Wishlist table - stores user's favorite items
    public class WishlistItem
    {
        [Key]
        public int WishlistItemId { get; set; }
        
        [Required]
        public int UserId { get; set; }
        
        [ForeignKey("UserId")]
        public virtual User User { get; set; }
        
        [Required]
        public int ProductId { get; set; }
        
        [ForeignKey("ProductId")]
        public virtual Product Product { get; set; }
        
        public DateTime AddedAt { get; set; } = DateTime.Now;
    }
}

// 2. DATABASE CONTEXT (Data/ApplicationDbContext.cs)
// ===============================================
using Microsoft.EntityFrameworkCore;
using AlmaFashion.Models;

namespace AlmaFashion.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }
        
        public DbSet<User> Users { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<WishlistItem> WishlistItems { get; set; }
        
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Configure relationships
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();
            
            // Seed initial data
            SeedData(modelBuilder);
        }
        
        private void SeedData(ModelBuilder modelBuilder)
        {
            // Seed admin user (password: admin123)
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    UserId = 1,
                    Name = "Admin",
                    Email = "admin@alma.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                    IsAdmin = true,
                    CreatedAt = DateTime.Now
                }
            );
            
            // Seed products
            var products = new[]
            {
                // Fall Collection
                new Product { ProductId = 1, Name = "Cozy Knit Sweater", Description = "Perfect for chilly autumn days", Price = 89, Season = "Fall", ImageUrl = "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop", StockQuantity = 50 },
                new Product { ProductId = 2, Name = "Autumn Midi Dress", Description = "Flowing and feminine", Price = 125, Season = "Fall", ImageUrl = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop", StockQuantity = 30 },
                new Product { ProductId = 3, Name = "Plaid Blazer", Description = "Classic autumn statement piece", Price = 159, Season = "Fall", ImageUrl = "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=400&h=400&fit=crop", StockQuantity = 25 },
                new Product { ProductId = 4, Name = "Velvet Pants", Description = "Luxurious comfort", Price = 95, Season = "Fall", ImageUrl = "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop", StockQuantity = 40 },
                new Product { ProductId = 5, Name = "Cashmere Cardigan", Description = "Ultimate softness", Price = 189, Season = "Fall", ImageUrl = "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=400&fit=crop", StockQuantity = 20 },
                new Product { ProductId = 6, Name = "Wool Coat", Description = "Elegant outerwear", Price = 245, Season = "Fall", ImageUrl = "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=400&h=400&fit=crop", StockQuantity = 15 },
                
                // Winter Collection
                new Product { ProductId = 7, Name = "Puffer Jacket", Description = "Stay warm in style", Price = 199, Season = "Winter", ImageUrl = "https://images.unsplash.com/photo-1548883354-7622d03aca27?w=400&h=400&fit=crop", StockQuantity = 35 },
                new Product { ProductId = 8, Name = "Turtleneck Set", Description = "Cozy layering essential", Price = 115, Season = "Winter", ImageUrl = "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=400&fit=crop", StockQuantity = 45 },
                new Product { ProductId = 9, Name = "Faux Fur Coat", Description = "Luxurious elegance", Price = 289, Season = "Winter", ImageUrl = "https://images.unsplash.com/photo-1580657018950-c7f7d6a6d990?w=400&h=400&fit=crop", StockQuantity = 10 },
                new Product { ProductId = 10, Name = "Thermal Leggings", Description = "Comfortable warmth", Price = 65, Season = "Winter", ImageUrl = "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop", StockQuantity = 60 },
                new Product { ProductId = 11, Name = "Wool Scarf Set", Description = "Complete your winter look", Price = 45, Season = "Winter", ImageUrl = "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400&h=400&fit=crop", StockQuantity = 75 },
                new Product { ProductId = 12, Name = "Winter Boots Style", Description = "Stylish and practical", Price = 155, Season = "Winter", ImageUrl = "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&h=400&fit=crop", StockQuantity = 28 },
                
                // Summer Collection
                new Product { ProductId = 13, Name = "Linen Dress", Description = "Light and breezy", Price = 95, Season = "Summer", ImageUrl = "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=400&fit=crop", StockQuantity = 42 },
                new Product { ProductId = 14, Name = "Flowy Maxi Skirt", Description = "Elegant and comfortable", Price = 78, Season = "Summer", ImageUrl = "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=400&fit=crop", StockQuantity = 38 },
                new Product { ProductId = 15, Name = "Cotton Crop Top", Description = "Summer essential", Price = 45, Season = "Summer", ImageUrl = "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=400&h=400&fit=crop", StockQuantity = 55 },
                new Product { ProductId = 16, Name = "Beach Cover Up", Description = "Perfect for the shore", Price = 55, Season = "Summer", ImageUrl = "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&h=400&fit=crop", StockQuantity = 33 },
                new Product { ProductId = 17, Name = "Sun Hat Collection", Description = "Stylish sun protection", Price = 35, Season = "Summer", ImageUrl = "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=400&h=400&fit=crop", StockQuantity = 48 },
                new Product { ProductId = 18, Name = "Breezy Jumpsuit", Description = "One-piece wonder", Price = 125, Season = "Summer", ImageUrl = "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=400&fit=crop", StockQuantity = 22 }
            };
            
            modelBuilder.Entity<Product>().HasData(products);
        }
    }
}

// 3. DTOs (Data Transfer Objects) (Models/DTOs.cs)
// ===============================================
namespace AlmaFashion.Models.DTOs
{
    public class LoginDto
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }
    
    public class RegisterDto
    {
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
    }
    
    public class UserDto
    {
        public int UserId { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public bool IsAdmin { get; set; }
    }
    
    public class ProductDto
    {
        public int ProductId { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public string Season { get; set; }
        public string ImageUrl { get; set; }
        public int StockQuantity { get; set; }
    }
    
    public class CreateOrderDto
    {
        public List<OrderItemDto> Items { get; set; }
    }
    
    public class OrderItemDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
    
    public class OrderDto
    {
        public int OrderId { get; set; }
        public decimal TotalAmount { get; set; }
        public string Status { get; set; }
        public DateTime OrderDate { get; set; }
        public List<OrderItemDetailDto> Items { get; set; }
    }
    
    public class OrderItemDetailDto
    {
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
    }
}

// 4. AUTHENTICATION CONTROLLER (Controllers/AuthController.cs)
// ===============================================
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AlmaFashion.Data;
using AlmaFashion.Models;
using AlmaFashion.Models.DTOs;
using BCrypt.Net;

namespace AlmaFashion.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        
        public AuthController(ApplicationDbContext context)
        {
            _context = context;
        }
        
        // POST: api/Auth/Login
        [HttpPost("Login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == loginDto.Email);
            
            if (user == null || !BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid email or password" });
            
            // Create session (in production, use JWT tokens)
            HttpContext.Session.SetInt32("UserId", user.UserId);
            HttpContext.Session.SetString("UserEmail", user.Email);
            HttpContext.Session.SetString("IsAdmin", user.IsAdmin.ToString());
            
            return Ok(new UserDto
            {
                UserId = user.UserId,
                Name = user.Name,
                Email = user.Email,
                IsAdmin = user.IsAdmin
            });
        }
        
        // POST: api/Auth/Register
        [HttpPost("Register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto registerDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);
            
            // Check if email already exists
            if (await _context.Users.AnyAsync(u => u.Email == registerDto.Email))
                return BadRequest(new { message = "Email already exists" });
            
            var user = new User
            {
                Name = registerDto.Name,
                Email = registerDto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
                IsAdmin = false
            };
            
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            
            // Auto login after registration
            HttpContext.Session.SetInt32("UserId", user.UserId);
            HttpContext.Session.SetString("UserEmail", user.Email);
            HttpContext.Session.SetString("IsAdmin", "False");
            
            return Ok(new UserDto
            {
                UserId = user.UserId,
                Name = user.Name,
                Email = user.Email,
                IsAdmin = user.IsAdmin
            });
        }
        
        // POST: api/Auth/Logout
        [HttpPost("Logout")]
        public IActionResult Logout()
        {
            HttpContext.Session.Clear();
            return Ok(new { message = "Logged out successfully" });
        }
        
        // GET: api/Auth/CurrentUser
        [HttpGet("CurrentUser")]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userId = HttpContext.Session.GetInt32("UserId");
            
            if (userId == null)
                return Unauthorized();
            
            var user = await _context.Users.FindAsync(userId.Value);
            
            if (user == null)
                return NotFound();
            
            return Ok(new UserDto
            {
                UserId = user.UserId,
                Name = user.Name,
                Email = user.Email,
                IsAdmin = user.IsAdmin
            });
        }
    }
}

// 5. PRODUCTS CONTROLLER (Controllers/ProductsController.cs)
// ===============================================
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AlmaFashion.Data;
using AlmaFashion.Models.DTOs;

namespace AlmaFashion.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        
        public ProductsController(ApplicationDbContext context)
        {
            _context = context;
        }
        
        // GET: api/Products
        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _context.Products
                .Select(p => new ProductDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    Season = p.Season,
                    ImageUrl = p.ImageUrl,
                    StockQuantity = p.StockQuantity
                })
                .ToListAsync();
            
            return Ok(products);
        }
        
        // GET: api/Products/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _context.Products
                .Where(p => p.ProductId == id)
                .Select(p => new ProductDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    Season = p.Season,
                    ImageUrl = p.ImageUrl,
                    StockQuantity = p.StockQuantity
                })
                .FirstOrDefaultAsync();
            
            if (product == null)
                return NotFound();
            
            return Ok(product);
        }
        
        // GET: api/Products/Season/Fall
        [HttpGet("Season/{season}")]
        public async Task<IActionResult> GetProductsBySeason(string season)
        {
            var products = await _context.Products
                .Where(p => p.Season.ToLower() == season.ToLower())
                .Select(p => new ProductDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    Season = p.Season,
                    ImageUrl = p.ImageUrl,
                    StockQuantity = p.StockQuantity
                })
                .ToListAsync();
            
            return Ok(products);
        }
    }
}

// 6. ORDERS CONTROLLER (Controllers/OrdersController.cs)
// ===============================================
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AlmaFashion.Data;
using AlmaFashion.Models;
using AlmaFashion.Models.DTOs;

namespace AlmaFashion.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        
        public OrdersController(ApplicationDbContext context)
        {
            _context = context;
        }
        
        // GET: api/Orders (User's orders)
        [HttpGet]
        public async Task<IActionResult> GetUserOrders()
        {
            var userId = HttpContext.Session.GetInt32("UserId");
            
            if (userId == null)
                return Unauthorized();
            
            var orders = await _context.Orders
                .Where(o => o.UserId == userId.Value)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Select(o => new OrderDto
                {
                    OrderId = o.OrderId,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    OrderDate = o.OrderDate,
                    Items = o.OrderItems.Select(oi => new OrderItemDetailDto
                    {
                        ProductName = oi.Product.Name,
                        Quantity = oi.Quantity,
                        Price = oi.Price
                    }).ToList()
                })
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
            
            return Ok(orders);
        }
        
        // POST: api/Orders
        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto orderDto)
        {
            var userId = HttpContext.Session.GetInt32("UserId");
            
            if (userId == null)
                return Unauthorized();
            
            if (!ModelState.IsValid || orderDto.Items == null || !orderDto.Items.Any())
                return BadRequest("Order must contain at least one item");
            
            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();
            
            foreach (var item in orderDto.Items)
            {
                var product = await _context.Products.FindAsync(item.ProductId);
                
                if (product == null)
                    return BadRequest($"Product with ID {item.ProductId} not found");
                
                if (product.StockQuantity < item.Quantity)
                    return BadRequest($"Insufficient stock for {product.Name}");
                
                totalAmount += product.Price * item.Quantity;
                
                orderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    Price = product.Price
                });
                
                // Update stock
                product.StockQuantity -= item.Quantity;
            }
            
            var order = new Order
            {
                UserId = userId.Value,
                TotalAmount = totalAmount,
                Status = "Processing",
                OrderItems = orderItems
            };
            
            _context.Orders.Add(order);
            await _context.SaveChangesAsync();
            
            return Ok(new { message = "Order created successfully", orderId = order.OrderId });
        }
        
        // GET: api/Orders/Admin (Admin only - all orders)
        [HttpGet("Admin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var isAdmin = HttpContext.Session.GetString("IsAdmin");
            
            if (isAdmin != "True")
                return Forbid();
            
            var orders = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Select(o => new
                {
                    o.OrderId,
                    CustomerName = o.User.Name,
                    CustomerEmail = o.User.Email,
                    o.TotalAmount,
                    o.Status,
                    o.OrderDate,
                    Items = o.OrderItems.Select(oi => new
                    {
                        oi.Product.Name,
                        oi.Quantity,
                        oi.Price
                    }).ToList()
                })
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();
            
            return Ok(orders);
        }
        
        // PUT: api/Orders/5/Status
        [HttpPut("{id}/Status")]
        public async Task<IActionResult> UpdateOrderStatus(int id, [FromBody] string status)
        {
            var isAdmin = HttpContext.Session.GetString("IsAdmin");
            
            if (isAdmin != "True")
                return Forbid();
            
            var order = await _context.Orders.FindAsync(id);
            
            if (order == null)
                return NotFound();
            
            var validStatuses = new[] { "Processing", "Shipped", "Delivered" };
            if (!validStatuses.Contains(status))
                return BadRequest("Invalid status");
            
            order.Status = status;
            await _context.SaveChangesAsync();
            
            return Ok(new { message = "Order status updated successfully" });
        }
    }
}

// 7. WISHLIST CONTROLLER (Controllers/WishlistController.cs)
// ===============================================
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AlmaFashion.Data;
using AlmaFashion.Models;
using AlmaFashion.Models.DTOs;

namespace AlmaFashion.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class WishlistController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        
        public WishlistController(ApplicationDbContext context)
        {
            _context = context;
        }
        
        // GET: api/Wishlist
        [HttpGet]
        public async Task<IActionResult> GetWishlist()
        {
            var userId = HttpContext.Session.GetInt32("UserId");
            
            if (userId == null)
                return Unauthorized();
            
            var wishlist = await _context.WishlistItems
                .Where(w => w.UserId == userId.Value)
                .Include(w => w.Product)
                .Select(w => new ProductDto
                {
                    ProductId = w.Product.ProductId,
                    Name = w.Product.Name,
                    Description = w.Product.Description,
                    Price = w.Product.Price,
                    Season = w.Product.Season,
                    ImageUrl = w.Product.ImageUrl,
                    StockQuantity = w.Product.StockQuantity
                })
                .ToListAsync();
            
            return Ok(wishlist);
        }
        
        // POST: api/Wishlist/5
        [HttpPost("{productId}")]
        public async Task<IActionResult> AddToWishlist(int productId)
        {
            var userId = HttpContext.Session.GetInt32("UserId");
            
            if (userId == null)
                return Unauthorized();
            
            // Check if product exists
            var product = await _context.Products.FindAsync(productId);
            if (product == null)
                return NotFound("Product not found");
            
            // Check if already in wishlist
            var exists = await _context.WishlistItems
                .AnyAsync(w => w.UserId == userId.Value && w.ProductId == productId);
            
            if (exists)
                return BadRequest("Product already in wishlist");
            
            var wishlistItem = new WishlistItem
            {
                UserId = userId.Value,
                ProductId = productId
            };
            
            _context.WishlistItems.Add(wishlistItem);
            await _context.SaveChangesAsync();
            
            return Ok(new { message = "Product added to wishlist" });
        }
        
        // DELETE: api/Wishlist/5
        [HttpDelete("{productId}")]
        public async Task<IActionResult> RemoveFromWishlist(int productId)
        {
            var userId = HttpContext.Session.GetInt32("UserId");
            
            if (userId == null)
                return Unauthorized();
            
            var wishlistItem = await _context.WishlistItems
                .FirstOrDefaultAsync(w => w.UserId == userId.Value && w.ProductId == productId);
            
            if (wishlistItem == null)
                return NotFound();
            
            _context.WishlistItems.Remove(wishlistItem);
            await _context.SaveChangesAsync();
            
            return Ok(new { message = "Product removed from wishlist" });
        }
    }
}

// 8. PROGRAM.CS (Main Configuration)
// ===============================================
using Microsoft.EntityFrameworkCore;
using AlmaFashion.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure Database (SQL Server)
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Configure Session
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromHours(2);
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
});

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder => builder
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader());
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowAll");
app.UseSession();
app.UseAuthorization();
app.MapControllers();

app.Run();

// 9. APPSETTINGS.JSON
// ===============================================
/*
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=(