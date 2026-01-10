# 📚 ĐỒ ÁN TỐT NGHIỆP

**Tên đề tài:** Hệ thống kết nối thợ sửa chữa và khách hàng tại nhà

## 🧩 1. Cấu trúc dự án

```bash
do_an_20232029p-main
│
├── client → Mã nguồn Frontend
└── server/API → Mã nguồn Backend
```
> ⚠️ **Lưu ý quan trọng:**  
> Hệ thống chỉ hoạt động đúng khi **Frontend và Backend được chạy đồng thời**.


---

## 💻 2. Yêu cầu hệ thống

Trước khi chạy dự án, cần cài đặt:

- Node.js (phiên bản 16 trở lên)
- .NET SDK (phiên bản 6.0 trở lên)
- Git
- Visual Studio Code (khuyến nghị)

---

## 🚀 3. Hướng dẫn chạy dự án

### 🔹 Bước 1: Mở thư mục dự án

```bash
Mở Terminal / PowerShell trong thư mục:

do_an_20232029p-main
```

---

### 🔹 Bước 2: Chạy Frontend

```bash
cd client
npm install
npm start

http://localhost:3000
```

---

### 🔹 Bước 3: Chạy Backend (API)

```bash
Mở một cửa sổ Terminal khác, sau đó:

cd server/API
dotnet restore
dotnet run
https://localhost:xxxx
```

## 4. Mô tả luồng hoạt động hệ thống

```bash
Người dùng truy cập giao diện Frontend trên trình duyệt.

Frontend gửi yêu cầu dữ liệu đến Backend thông qua API.

Backend xử lý nghiệp vụ, truy xuất dữ liệu và trả kết quả về Frontend.

Frontend hiển thị dữ liệu cho người dùng.

Frontend và Backend phải luôn chạy song song để hệ thống hoạt động ổn định.
```

## 5. Lưu ý khi sử dụng

```bash

Nếu chỉ chạy Frontend mà không chạy Backend → hệ thống không thể hoạt động.

Nếu chỉ chạy Backend mà không chạy Frontend → người dùng không thể truy cập hệ thống.

Khi thay đổi mã nguồn, cần khởi động lại dịch vụ tương ứng.
```

## 🛠 6. Công nghệ sử dụng

```bash
Frontend: ReactJS / HTML / CSS / JavaScript

Backend: ASP.NET Core Web API

Cơ sở dữ liệu: Postgresql

Quản lý mã nguồn: Git, GitLab
```
