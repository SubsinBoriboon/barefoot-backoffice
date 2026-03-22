# Bearfoot Backoffice - System Architecture Overview

โปรเจกต์ **Bearfoot Backoffice** ถูกออกแบบมาเป็นระบบจัดการหลังบ้าน (Admin/Backoffice) สำหรับร้านค้ารองเท้าหรือสินค้าแฟชั่น โดยมีโครงสร้างระบบ (Architecture) ที่ชัดเจนและแบ่งเป็นสัดส่วนดังนี้

## 1. Core Architecture (รูปแบบสถาปัตยกรรมหลัก)
ระบบนี้ใช้สถาปัตยกรรมแบบ **Monolithic (Full-stack Next.js)** ที่รวมทั้ง Frontend (UI) และ Backend (API) ไว้ในโปรเจกต์เดียวกัน ผ่าน Next.js App Router (โฟลเดอร์ `app/`)
*   **Frontend**: เป็น Server-Side Rendering (SSR) และ Client-Side Components (React)
*   **Backend**: เป็น API Routes (Serverless Functions) ซ่อนอยู่ในโฟลเดอร์ `app/api/`

## 2. Database Schema (สถาปัตยกรรมฐานข้อมูล)
ออกแบบด้วย **Prisma ORM** เชื่อมต่อกับ PostgreSQL โดยมี Entities หลักที่สัมพันธ์กันดังนี้:
*   **User Management**: `User`, `UserAddress`, `PasswordResetToken` (รองรับ Role ได้แก่ ADMIN, CUSTOMER, VENDOR)
*   **Product Catalog**: `Product`, `Category`, `ProductVariant` (รองรับสี, ไซส์, SKU, สต๊อก), `ProductImage`, `ProductVideo`, `ProductTranslation` (รองรับหลายภาษา), `Activity`
*   **Order & Checkout**: `Order`, `OrderItem`, `CartItem`, `OrderStatusHistory`, `ShippingInfo`
*   **Promotion & Marketing**: `Promotion`, `Banner`, `Popup`
*   **Payment**: `PaymentTransaction` (รองรับสถานะ PENDING, COMPLETED, FAILED, COD)
*   **Engagement**: `Review`, `Favorite`

## 3. Directory Structure (โครงสร้างโฟลเดอร์)

### `app/` (Frontend Pages)
หน้าที่แอดมินใช้จัดการระบบ (Pages) ถูกแบ่งตาม Business Logic:
*   `/orders` - จัดการคำสั่งซื้อ
*   `/products` - จัดการสินค้า (เพิ่ม/แก้ไข/ดู)
*   `/users` หรือ `/customers` - จัดการข้อมูลผู้ใช้งาน
*   `/categories` - จัดการหมวดหมู่สินค้า
*   `/promotions` - จัดการส่วนลดต่างๆ
*   `/analytics` - หน้าดูสถิติ/รายงาน
*   `/login` - ระบบยืนยันตัวตนของแอดมิน

### `app/api/` (Backend Endpoints)
API Endpoint ที่ทำงานฝั่ง Server ถูกแยกตาม Resource คล้ายคลึงกับ Frontend:
*   `/api/auth/` - ล็อกอิน, สมัคร, รีเซ็ตรหัสผ่าน, เช็ค Session JWT
*   `/api/products/`, `/api/categories/`, `/api/orders/`, `/api/users/`, ฯลฯ - CRUD Operations สำหรับจัดการข้อมูลต่างๆ
*   `/api/upload/` - API สำหรับอัปโหลดไฟล์/รูปภาพ (เชื่อมต่อกับ Amazon S3)
*   `/api/payments/` - จัดการธุรกรรมและการชำระเงิน

### `app/components/` (Shared UI Components)
คอมโพเนนต์ที่ใช้ซ้ำในหลายๆ หน้า เช่น:
*   `Sidebar.tsx`, `Header.tsx`, `DashboardLayout.tsx` (โครงร่างหน้าตาแอดมิน)
*   `*Modal.tsx` เช่น `AddProductModal.tsx`, `ProductEditModal.tsx`, `PromotionModal.tsx` (ป๊อปอัพฟอร์มต่างๆ)
*   `ui/` (ส่วนประกอบย่อย เช่น ปุ่ม, อินพุตพื้นฐาน)

### `utils/` (Helper Functions)
ฟังก์ชันที่ใช้งานร่วมกันทั้งฝั่ง Client และ Server เช่น `formatters.ts` (จัดฟอร์แมตวันที่, ตัวเลข) และ `error.ts` (จัดการ Error)

## 4. Security & Authentication
*   **Authentication**: ใช้ JWT (JSON Web Token) โดยตรวจสอบ Token ผ่าน Middleware (`app/middleware.ts` หรือโฟลเดอร์ `middleware`) เพื่อป้องกันการเข้าถึงหน้าแอดมินหรือ API ที่ต้องมีสิทธิ์ก่อน
*   **Password Storage**: เข้ารหัสผ่านด้วย `bcryptjs` ก่อนบันทึกลงฐานข้อมูล

## 5. Third-party Integrations (การเชื่อมต่อกับระบบภายนอก)
*   **AWS S3**: โค้ดมีการใช้ `@aws-sdk/client-s3` เพื่ออัปโหลดและดึงรูปภาพ (สินค้า, แบนเนอร์, โปรไฟล์) มาใช้งาน
*   **Stripe / Payment Gateway**: ดูจากโมเดล `PaymentTransaction` มีฟิลด์ `stripe_response` แสดงว่าระบบรองรับการเชื่อมต่อกับ Stripe สำหรับรับชำระเงิน

**สรุป**: โครงสร้างแบบนี้เหมาะมากสำหรับแอปพลิเคชันตระกูล Backoffice/E-commerce Admin เพราะพัฒนาได้รวดเร็ว จัดการข้อมูลผ่าน Prisma ได้สะดวก และง่ายต่อการปรับแต่ง UI/UX ไปพร้อมกับ API บน Next.js ตลอดเวลาครับ
