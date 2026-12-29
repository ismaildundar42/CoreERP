<div align="center">

# CoreERP

**4 Katmanlı (N-Tier) .NET 10 Web API & React ERP Sistemi**

Stok, cari, depo, sipariş yönetimi, Dapper raporlama ve rol bazlı JWT yetkilendirme (`Admin` / `User`) özelliklerini sade ve anlaşılır bir mimaride birleştirir.

<p>
  <img src="https://img.shields.io/badge/.NET_10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt=".NET 10" />
  <img src="https://img.shields.io/badge/EF_Core_10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="EF Core 10" />
  <img src="https://img.shields.io/badge/Dapper-0078D4?style=for-the-badge&logo=databricks&logoColor=white" alt="Dapper" />
  <img src="https://img.shields.io/badge/MSSQL-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white" alt="MSSQL" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
</p>
<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger" />
</p>

[Ekran Görüntüleri](#ekran-görüntüleri) · [Mimari](#mimari-yapı) · [API Endpoint'leri](#api-endpointleri) · [Kurulum](#kurulum-ve-çalıştırma)

</div>

---

## Ekran Görüntüleri

> Görselleri `docs/screenshots/` klasörüne aşağıdaki dosya adlarıyla kaydettiğinde README üzerinde otomatik görünecektir.

### Giriş Ekranı (JWT Auth)
![Giriş Ekranı](docs/screenshots/login.png)
<!-- Buraya: Login / Kayıt Ol ekranının kırpılmış görüntüsünü koy -->

### Dashboard (Dapper Raporları)
![Dashboard](docs/screenshots/dashboard.png)
<!-- Buraya: Antrasit sidebar + 4 özet kart + stok/satış tablolarının göründüğü Dashboard görüntüsünü koy -->

### Stok Yönetimi
![Stok Yönetimi](docs/screenshots/stocks.png)
<!-- Buraya: Anlık Stok Bakiyeleri ve Giriş/Çıkış rozetli Hareket Geçmişi görüntüsünü koy -->

### Siparişler
![Siparişler](docs/screenshots/orders.png)
<!-- Buraya: Sipariş kartı, ürün satırları ve durum değiştirme dropdown'ının göründüğü görüntüyü koy -->

### Swagger UI (JWT Authorize & Endpoint'ler)
![Swagger UI](docs/screenshots/swagger.png)
<!-- Buraya: Swagger'da kilit simgeleri ve endpoint listesinin göründüğü görüntüyü koy -->

---

## Kullanılan Teknolojiler

### Backend
- **.NET 10** — ASP.NET Core Web API
- **Entity Framework Core 10** — Code-First, Fluent API, Migrations, Seed Data, Optimistic Concurrency (`RowVersion`)
- **Dapper** — Ham SQL ile yüksek performanslı raporlama sorguları
- **MSSQL (SQL Server)** — İlişkisel veritabanı
- **JWT Bearer Authentication** — `BCrypt.Net-Next` şifre hash'leme + Rol Bazlı Yetkilendirme (`Admin` / `User`)
- **Swashbuckle (Swagger UI)** — Bearer token destekli API dokümantasyonu ve test arayüzü
- **Global Exception Middleware** — Merkezi hata yakalama (`DbUpdateConcurrencyException` → `409 Conflict`)

### Frontend
- **React (Vite)**
- **Tailwind CSS**
- **Lucide React** (ikon seti)
- **Vite Dev Proxy** (`/api` → `https://localhost:7071`)

---

## Mimari Yapı

Proje, sorumlulukların net ayrıldığı klasik **N-Tier** mimari üzerine kuruludur:

```mermaid
flowchart LR
    UI["CoreERP.Frontend (React + Vite)"] --> API["CoreERP.WebAPI (Controllers + Middleware)"]
    API --> BLL["CoreERP.Business (Services + DTOs)"]
    BLL --> UOW["CoreERP.DataAccess (UnitOfWork + GenericRepository)"]
    BLL --> DAP["CoreERP.DataAccess (DapperContext)"]
    UOW --> ENT["CoreERP.Entity (POCOs)"]
    UOW --> DB[("MSSQL (CoreERPDb)")]
    DAP --> DB
```

### Tasarım Kararları
- **Enum yerine Lookup Tabloları:** `AccountType`, `StockMovementType`, `OrderStatus` ve `Role` veritabanında ayrı tablolar olarak tutulur ve Foreign Key ile bağlanır. Kod değişikliği olmadan yeni tip/durum eklenebilir ve Dapper sorgularında doğrudan okunabilir.
- **Kalıtımsız (BaseEntity'siz) Sade Entity'ler:** Her entity kendi `<SınıfAdı>Id` birincil anahtarını ve gerekli alanlarını doğrudan içinde taşır; Dapper `JOIN` sorgularında `Id` çakışmasını önler.
- **Hibrit Veri Erişimi (EF Core + Dapper):**
  - Ekleme, güncelleme, silme ve çoklu tablo transaction'larında (`Order` + `OrderItem` + `StockBalance` + `StockMovement`) **EF Core + Unit of Work** kullanılır.
  - Toplama/gruplama gerektiren raporlarda (`stock-summary`, `sales-by-account`) **Dapper** ile saf SQL çalıştırılır.
- **Optimistic Concurrency (`RowVersion`):** `StockBalance` tablosundaki eşzamanlı güncelleme çakışmaları MSSQL `rowversion` ile yakalanır ve Global Exception Middleware tarafından `409 Conflict` olarak döndürülür.
- **Güvenli Kayıt Akışı:** `Register` endpoint'i dışarıdan rol kabul etmez; kayıt olan her kullanıcı varsayılan olarak `User` (`RoleId = 2`) rolüyle oluşturulur ve şifreler `BCrypt` ile hash'lenir.

---

## Proje Klasör Yapısı

```text
CoreERP/
├── CoreERP.Entity/
│   └── Entities/              # 12 sade POCO entity (Lookup, Ana Kart, Hareket, User/Role)
├── CoreERP.DataAccess/
│   ├── Context/               # AppDbContext (Fluent API + Seed Data) & DapperContext
│   ├── Migrations/            # EF Core Code-First migration dosyaları
│   ├── Repositories/          # IGenericRepository & GenericRepository
│   └── UnitOfWork/            # IUnitOfWork & UnitOfWork
├── CoreERP.Business/
│   ├── Abstract/              # Servis arayüzleri (IProductService, IOrderService, ...)
│   ├── Concrete/              # Servis uygulamaları (iş kuralları + mapping + JWT üretimi)
│   └── DTOs/                  # Modül bazlı Request / Response DTO sınıfları
├── CoreERP.WebAPI/
│   ├── Controllers/           # 8 REST Controller
│   ├── Middleware/            # GlobalExceptionMiddleware
│   ├── appsettings.json       # ConnectionStrings & JwtSettings
│   └── Program.cs             # DI, CORS, JWT, Swagger ve middleware pipeline
└── CoreERP.Frontend/
    ├── vite.config.js         # Tailwind v4 & /api proxy ayarı
    └── src/
        ├── api.js             # Merkezi fetch istemcisi + Bearer token yönetimi
        ├── App.jsx            # Auth gate, sidebar layout ve sayfa geçişleri
        └── pages/             # Login, Dashboard, Products, Accounts, Warehouses, Stocks, Orders
```

---

## Veritabanı Tabloları

| Grup | Tablolar | Açıklama |
| :--- | :--- | :--- |
| **Lookup** | `AccountTypes`, `StockMovementTypes`, `OrderStatuses`, `Roles` | Seed Data ile otomatik dolan sabit tip ve durum tabloları |
| **Ana Kartlar** | `Accounts`, `Products`, `Warehouses` | Cari, ürün ve depo tanımları |
| **Hareket / İşlem** | `StockBalances`, `StockMovements`, `Orders`, `OrderItems` | Anlık stok bakiyesi (`RowVersion`), stok hareket defteri, sipariş başlık/satır |
| **Kimlik** | `Users` | `BCrypt` hash'li şifre ve `RoleId` bağlantısı |

### Sipariş & Stok Akışı
1. **Sipariş Oluşturma (`POST /api/Orders`):** `Orders`, `OrderItems`, `StockBalances` (`-=`) ve `StockMovements` (*Satış Çıkışı*) tek bir `UnitOfWork.SaveChangesAsync()` transaction'ı içinde yazılır. Yetersiz stok varsa hiçbir tablo değişmez.
2. **Sipariş İptali (`PUT /api/Orders/{id}/status/4`):** İptal durumuna geçen siparişin satırları `StockBalances` tablosuna geri eklenir (`+=`) ve `StockMovements` tablosuna iade kaydı atılır. Zaten iptal edilmiş siparişin tekrar iptal edilmesi engellenir.

---

## API Endpoint'leri

> `Auths` dışındaki tüm controller'lar `[Authorize]` ile korunur.

| Modül | Method & Route | Yetki | Açıklama |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/Auths/register` | Herkes | Yeni kullanıcı kaydı (`User` rolü) |
| **Auth** | `POST /api/Auths/login` | Herkes | Giriş yapıp JWT token alma |
| **Products** | `GET /api/Products` · `GET /api/Products/{id}` | `Authorize` | Ürün listeleme / detay |
| **Products** | `POST` · `PUT /{id}` · `DELETE /{id}` | `Admin` | Ürün ekleme, güncelleme, silme |
| **Accounts** | `GET` · `GET /{id}` · `POST` · `PUT /{id}` | `Authorize` | Cari kart işlemleri |
| **Accounts** | `DELETE /api/Accounts/{id}` | `Admin` | Cari silme |
| **Warehouses** | `GET /api/Warehouses` · `GET /{id}` | `Authorize` | Depo listeleme / detay |
| **Warehouses** | `POST` · `PUT /{id}` · `DELETE /{id}` | `Admin` | Depo ekleme, güncelleme, silme |
| **Stocks** | `GET /api/Stocks/GetBalances` | `Authorize` | Anlık depo bazlı stok bakiyeleri |
| **Stocks** | `GET /api/Stocks/GetMovements` | `Authorize` | Stok hareket geçmişi |
| **Stocks** | `POST /api/Stocks` | `Admin` | Manuel stok giriş/çıkış hareketi |
| **Orders** | `GET` · `GET /{id}` · `POST` | `Authorize` | Sipariş listeleme ve oluşturma |
| **Orders** | `PUT /api/Orders/{id}/status/{orderStatusId}` | `Admin` | Sipariş durumu değiştirme / iptal |
| **Lookups** | `GET /api/Lookups/GetAccountTypes` | `Authorize` | Cari tipleri |
| **Lookups** | `GET /api/Lookups/GetStockMovementTypes` | `Authorize` | Stok hareket tipleri |
| **Lookups** | `GET /api/Lookups/GetOrderStatuses` | `Authorize` | Sipariş durumları |
| **Reports** | `GET /api/Reports/stock-summary` | `Authorize` | Dapper — depo bazlı stok ve değer özeti |
| **Reports** | `GET /api/Reports/sales-by-account` | `Authorize` | Dapper — cari bazlı sipariş ve ciro özeti |

---

## Kurulum ve Çalıştırma

### 1. Veritabanı Bağlantısı ve Migration
`CoreERP.WebAPI/appsettings.json` içindeki `DefaultConnection` ve `JwtSettings:SecretKey` değerlerini kendi ortamına göre güncelle:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.\\SQLEXPRESS;Database=CoreERPDb;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "JwtSettings": {
    "SecretKey": "EN_AZ_32_KARAKTERLIK_GIZLI_ANAHTARINIZ",
    "Issuer": "CoreERP.WebAPI",
    "Audience": "CoreERP.Frontend",
    "ExpiryMinutes": 120
  }
}
```

Proje kök klasöründe migration'ları uygula:
```powershell
dotnet ef database update --project CoreERP.DataAccess --startup-project CoreERP.WebAPI
```

### 2. Backend'i Başlat
```powershell
dotnet run --project CoreERP.WebAPI --launch-profile https
```
Swagger arayüzü: `https://localhost:7071/swagger`

### 3. Frontend'i Başlat
```powershell
cd CoreERP.Frontend
npm install
npm run dev
```
Arayüz: `http://localhost:5173`

### 4. İlk Admin Kullanıcısını Atama
Kayıt ekranından (`Kayıt Ol`) ilk hesabını oluşturduktan sonra veritabanında `Admin` rolü (`RoleId = 1`) verebilirsin:

```sql
UPDATE Users
SET RoleId = 1
WHERE Email = 'ornek@coreerp.com';
```
*(Değişiklikten sonra yeni rolün token'a yansıması için çıkış yapıp tekrar giriş yap.)*

---

## Gelecek Geliştirmeler
- `FluentValidation` ile DTO doğrulama kurallarının ayrıştırılması
- Listeleme endpoint'lerinde sayfalama (pagination) ve arama/filtreleme
- `Serilog` ile yapılandırılmış dosya/konsol loglama
- `xUnit` ile `StockService` ve `OrderService` için birim testleri
- `Docker Compose` ile tek komutta kurulum

