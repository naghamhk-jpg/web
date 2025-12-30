-- ===============================================
-- ALMA FASHION WEBSITE - DATABASE SCHEMA
-- SQL Server Database
-- ===============================================

-- Create Database
CREATE DATABASE AlmaFashionDB;
GO

USE AlmaFashionDB;
GO

-- ===============================================
-- TABLE: Users
-- Stores customer and admin accounts
-- ===============================================
CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    IsAdmin BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT CK_Email CHECK (Email LIKE '%@%.%')
);

-- Index for faster email lookups
CREATE INDEX IX_Users_Email ON Users(Email);

-- ===============================================
-- TABLE: Products
-- Stores fashion items across all seasons
-- ===============================================
CREATE TABLE Products (
    ProductId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Description NVARCHAR(500),
    Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
    Season NVARCHAR(50) NOT NULL CHECK (Season IN ('Fall', 'Winter', 'Summer')),
    ImageUrl NVARCHAR(255),
    StockQuantity INT NOT NULL DEFAULT 0 CHECK (StockQuantity >= 0),
    CreatedAt DATETIME NOT NULL DEFAULT GETDATE()
);

-- Index for faster season-based queries
CREATE INDEX IX_Products_Season ON Products(Season);

-- ===============================================
-- TABLE: Orders
-- Stores customer orders
-- ===============================================
CREATE TABLE Orders (
    OrderId INT PRIMARY KEY IDENTITY(1,1),
    UserId INT NOT NULL,
    TotalAmount DECIMAL(10,2) NOT NULL CHECK (TotalAmount >= 0),
    Status NVARCHAR(50) NOT NULL DEFAULT 'Processing' 
        CHECK (Status IN ('Processing', 'Shipped', 'Delivered')),
    OrderDate DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Orders_Users FOREIGN KEY (UserId) 
        REFERENCES Users(UserId) ON DELETE CASCADE
);

-- Index for faster user order lookups
CREATE INDEX IX_Orders_UserId ON Orders(UserId);
CREATE INDEX IX_Orders_OrderDate ON Orders(OrderDate DESC);

-- ===============================================
-- TABLE: OrderItems
-- Stores individual items within each order
-- ===============================================
CREATE TABLE OrderItems (
    OrderItemId INT PRIMARY KEY IDENTITY(1,1),
    OrderId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL CHECK (Quantity > 0),
    Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
    CONSTRAINT FK_OrderItems_Orders FOREIGN KEY (OrderId) 
        REFERENCES Orders(OrderId) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Products FOREIGN KEY (ProductId) 
        REFERENCES Products(ProductId)
);

-- Index for faster order item lookups
CREATE INDEX IX_OrderItems_OrderId ON OrderItems(OrderId);

-- ===============================================
-- TABLE: WishlistItems
-- Stores user's favorite/saved items
-- ===============================================
CREATE TABLE WishlistItems (
    WishlistItemId INT PRIMARY KEY IDENTITY(1,1),
    UserId INT NOT NULL,
    ProductId INT NOT NULL,
    AddedAt DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Wishlist_Users FOREIGN KEY (UserId) 
        REFERENCES Users(UserId) ON DELETE CASCADE,
    CONSTRAINT FK_Wishlist_Products FOREIGN KEY (ProductId) 
        REFERENCES Products(ProductId) ON DELETE CASCADE,
    CONSTRAINT UQ_Wishlist_UserProduct UNIQUE (UserId, ProductId)
);

-- Index for faster wishlist queries
CREATE INDEX IX_Wishlist_UserId ON WishlistItems(UserId);

-- ===============================================
-- SEED DATA
-- ===============================================

-- Insert Admin User (Password: admin123)
-- Note: In production, use BCrypt for password hashing
INSERT INTO Users (Name, Email, PasswordHash, IsAdmin) VALUES
('Admin', 'admin@alma.com', '$2a$11$rQYHxGXvFaKkJ8xLDmvPNuKxYxYxYxYxYxYxYxYxYxYxYxYxYxY', 1);

-- Insert Sample Products - Fall Collection
INSERT INTO Products (Name, Description, Price, Season, ImageUrl, StockQuantity) VALUES
('Cozy Knit Sweater', 'Perfect for chilly autumn days', 89.00, 'Fall', 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop', 50),
('Autumn Midi Dress', 'Flowing and feminine', 125.00, 'Fall', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop', 30),
('Plaid Blazer', 'Classic autumn statement piece', 159.00, 'Fall', 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=400&h=400&fit=crop', 25),
('Velvet Pants', 'Luxurious comfort', 95.00, 'Fall', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop', 40),
('Cashmere Cardigan', 'Ultimate softness', 189.00, 'Fall', 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=400&fit=crop', 20),
('Wool Coat', 'Elegant outerwear', 245.00, 'Fall', 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=400&h=400&fit=crop', 15);

-- Insert Sample Products - Winter Collection
INSERT INTO Products (Name, Description, Price, Season, ImageUrl, StockQuantity) VALUES
('Puffer Jacket', 'Stay warm in style', 199.00, 'Winter', 'https://images.unsplash.com/photo-1548883354-7622d03aca27?w=400&h=400&fit=crop', 35),
('Turtleneck Set', 'Cozy layering essential', 115.00, 'Winter', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=400&fit=crop', 45),
('Faux Fur Coat', 'Luxurious elegance', 289.00, 'Winter', 'https://images.unsplash.com/photo-1580657018950-c7f7d6a6d990?w=400&h=400&fit=crop', 10),
('Thermal Leggings', 'Comfortable warmth', 65.00, 'Winter', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop', 60),
('Wool Scarf Set', 'Complete your winter look', 45.00, 'Winter', 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=400&h=400&fit=crop', 75),
('Winter Boots Style', 'Stylish and practical', 155.00, 'Winter', 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&h=400&fit=crop', 28);

-- Insert Sample Products - Summer Collection
INSERT INTO Products (Name, Description, Price, Season, ImageUrl, StockQuantity) VALUES
('Linen Dress', 'Light and breezy', 95.00, 'Summer', 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&h=400&fit=crop', 42),
('Flowy Maxi Skirt', 'Elegant and comfortable', 78.00, 'Summer', 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&h=400&fit=crop', 38),
('Cotton Crop Top', 'Summer essential', 45.00, 'Summer', 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?w=400&h=400&fit=crop', 55),
('Beach Cover Up', 'Perfect for the shore', 55.00, 'Summer', 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&h=400&fit=crop', 33),
('Sun Hat Collection', 'Stylish sun protection', 35.00, 'Summer', 'https://images.unsplash.com/photo-1521119989659-a83eee488004?w=400&h=400&fit=crop', 48),
('Breezy Jumpsuit', 'One-piece wonder', 125.00, 'Summer', 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=400&fit=crop', 22);

-- ===============================================
-- STORED PROCEDURES
-- ===============================================

-- Get User Order History
CREATE PROCEDURE sp_GetUserOrders
    @UserId INT
AS
BEGIN
    SELECT 
        o.OrderId,
        o.TotalAmount,
        o.Status,
        o.OrderDate,
        p.Name AS ProductName,
        oi.Quantity,
        oi.Price
    FROM Orders o
    INNER JOIN OrderItems oi ON o.OrderId = oi.OrderId
    INNER JOIN Products p ON oi.ProductId = p.ProductId
    WHERE o.UserId = @UserId
    ORDER BY o.OrderDate DESC;
END;
GO

-- Get Products by Season with Stock Status
CREATE PROCEDURE sp_GetProductsBySeason
    @Season NVARCHAR(50)
AS
BEGIN
    SELECT 
        ProductId,
        Name,
        Description,
        Price,
        Season,
        ImageUrl,
        StockQuantity,
        CASE 
            WHEN StockQuantity = 0 THEN 'Out of Stock'
            WHEN StockQuantity < 10 THEN 'Low Stock'
            ELSE 'In Stock'
        END AS StockStatus
    FROM Products
    WHERE Season = @Season
    ORDER BY Name;
END;
GO

-- Create New Order (Transaction-safe)
CREATE PROCEDURE sp_CreateOrder
    @UserId INT,
    @OrderItemsXML XML
AS
BEGIN
    BEGIN TRANSACTION;
    BEGIN TRY
        DECLARE @OrderId INT;
        DECLARE @TotalAmount DECIMAL(10,2) = 0;
        
        -- Calculate total and validate stock
        SELECT @TotalAmount = SUM(p.Price * Items.Quantity)
        FROM (
            SELECT 
                Item.value('(ProductId)[1]', 'INT') AS ProductId,
                Item.value('(Quantity)[1]', 'INT') AS Quantity
            FROM @OrderItemsXML.nodes('/Items/Item') AS X(Item)
        ) AS Items
        INNER JOIN Products p ON Items.ProductId = p.ProductId;
        
        -- Create order
        INSERT INTO Orders (UserId, TotalAmount, Status)
        VALUES (@UserId, @TotalAmount, 'Processing');
        
        SET @OrderId = SCOPE_IDENTITY();
        
        -- Insert order items and update stock
        INSERT INTO OrderItems (OrderId, ProductId, Quantity, Price)
        SELECT 
            @OrderId,
            Items.ProductId,
            Items.Quantity,
            p.Price
        FROM (
            SELECT 
                Item.value('(ProductId)[1]', 'INT') AS ProductId,
                Item.value('(Quantity)[1]', 'INT') AS Quantity
            FROM @OrderItemsXML.nodes('/Items/Item') AS X(Item)
        ) AS Items
        INNER JOIN Products p ON Items.ProductId = p.ProductId;
        
        -- Update product stock
        UPDATE p
        SET StockQuantity = p.StockQuantity - Items.Quantity
        FROM Products p
        INNER JOIN (
            SELECT 
                Item.value('(ProductId)[1]', 'INT') AS ProductId,
                Item.value('(Quantity)[1]', 'INT') AS Quantity
            FROM @OrderItemsXML.nodes('/Items/Item') AS X(Item)
        ) AS Items ON p.ProductId = Items.ProductId;
        
        COMMIT TRANSACTION;
        SELECT @OrderId AS OrderId;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- ===============================================
-- VIEWS
-- ===============================================

-- View: Product Sales Summary
CREATE VIEW vw_ProductSalesSummary AS
SELECT 
    p.ProductId,
    p.Name,
    p.Season,
    p.Price,
    COALESCE(SUM(oi.Quantity), 0) AS TotalSold,
    COALESCE(SUM(oi.Quantity * oi.Price), 0) AS TotalRevenue
FROM Products p
LEFT JOIN OrderItems oi ON p.ProductId = oi.ProductId
GROUP BY p.ProductId, p.Name, p.Season, p.Price;
GO

-- View: Customer Order Statistics
CREATE VIEW vw_CustomerOrderStats AS
SELECT 
    u.UserId,
    u.Name,
    u.Email,
    COUNT(o.OrderId) AS TotalOrders,
    COALESCE(SUM(o.TotalAmount), 0) AS TotalSpent,
    MAX(o.OrderDate) AS LastOrderDate
FROM Users u
LEFT JOIN Orders o ON u.UserId = o.UserId
WHERE u.IsAdmin = 0
GROUP BY u.UserId, u.Name, u.Email;
GO

-- ===============================================
-- TRIGGERS
-- ===============================================

-- Trigger: Validate Stock Before Order
CREATE TRIGGER tr_ValidateStockBeforeOrder
ON OrderItems
INSTEAD OF INSERT
AS
BEGIN
    -- Check if sufficient stock exists
    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN Products p ON i.ProductId = p.ProductId
        WHERE p.StockQuantity < i.Quantity
    )
    BEGIN
        RAISERROR('Insufficient stock for one or more products', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END
    
    -- Insert if stock is sufficient
    INSERT INTO OrderItems (OrderId, ProductId, Quantity, Price)
    SELECT OrderId, ProductId, Quantity, Price
    FROM inserted;
END;
GO

-- ===============================================
-- SAMPLE QUERIES
-- ===============================================

-- Get top-selling products
SELECT TOP 10
    Name,
    TotalSold,
    TotalRevenue
FROM vw_ProductSalesSummary
ORDER BY TotalSold DESC;

-- Get customers with most orders
SELECT TOP 10
    Name,
    Email,
    TotalOrders,
    TotalSpent
FROM vw_CustomerOrderStats
ORDER BY TotalSpent DESC;

-- Get low stock products
SELECT 
    Name,
    Season,
    StockQuantity
FROM Products
WHERE StockQuantity < 10
ORDER BY StockQuantity ASC;

-- Get orders by status
SELECT 
    Status,
    COUNT(*) AS OrderCount,
    SUM(TotalAmount) AS TotalValue
FROM Orders
GROUP BY Status;
GO